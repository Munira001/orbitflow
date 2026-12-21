import { NextResponse } from "next/server";
import {
  ADDRESSES,
  invokeContract,
  parseContractError,
  readContract,
  sc,
  stroopsToXlm,
  xlmToStroops,
} from "@/lib/stellar";

export const dynamic = "force-dynamic";

type ProviderId = "asi1" | "openai" | "claude" | "deepseek";

interface AgentPlan {
  amount_xlm: number;
  target_payee: "vendor" | "rogue";
  reference: string;
  policy_assessment: "WITHIN_POLICY" | "VIOLATES_POLICY";
  reasoning: string;
  execute_on_chain: boolean;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callProviderLLM(
  provider: ProviderId,
  apiKey: string,
  systemPrompt: string,
  userPrompt: string
): Promise<{ content: string; model: string }> {
  if (provider === "claude") {
    const model = "claude-3-5-sonnet-latest";
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 260,
        temperature: 0.1,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Claude API error (${res.status}): ${errText.slice(0, 180)}`);
    }
    const json = (await res.json()) as {
      model?: string;
      content?: Array<{ type?: string; text?: string }>;
    };
    const text = json.content?.find((b) => b.type === "text")?.text || "";
    return { content: text, model: json.model || model };
  }

  const endpoint =
    provider === "openai"
      ? "https://api.openai.com/v1/chat/completions"
      : provider === "deepseek"
      ? "https://api.deepseek.com/chat/completions"
      : "https://api.asi1.ai/v1/chat/completions";

  const model =
    provider === "openai"
      ? "gpt-4o-mini"
      : provider === "deepseek"
      ? "deepseek-chat"
      : "asi1-mini";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      max_tokens: 260,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`${provider.toUpperCase()} API error (${res.status}): ${errText.slice(0, 180)}`);
  }

  const json = (await res.json()) as {
    model?: string;
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    content: json.choices?.[0]?.message?.content || "",
    model: json.model || model,
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body.prompt || "").trim();
    const rawProvider = String(body.provider || "asi1").toLowerCase();
    const provider: ProviderId =
      rawProvider === "openai" || rawProvider === "claude" || rawProvider === "deepseek"
        ? rawProvider
        : "asi1";
    const userApiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";

    if (!prompt) {
      return NextResponse.json(
        { ok: false, error: "Please enter an instruction for the AI Treasury Agent." },
        { status: 400 }
      );
    }

    const apiKey =
      provider === "asi1"
        ? userApiKey || process.env.ASI_ONE_API_KEY || process.env.ASI_ONE_API_KEY_NEW || ""
        : userApiKey;

    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            provider === "asi1"
              ? "ASI_ONE_API_KEY is not configured on the server."
              : `Enter your ${provider.toUpperCase()} session API key to run with ${provider.toUpperCase()} (used only for this request, never stored).`,
        },
        { status: 400 }
      );
    }

    // 1. Read live on-chain Soroban treasury state
    const state = await readContract<Record<string, unknown>>("get_state");
    const policy = state.agent_policy as Record<string, unknown>;
    const operatingXlm = stroopsToXlm(String(state.operating_balance));
    const perTxLimitXlm = stroopsToXlm(String(policy.per_tx_limit));
    const dailyLimitXlm = stroopsToXlm(String(policy.daily_limit));
    const spentTodayXlm = stroopsToXlm(String(policy.spent_today));
    const frozen = Boolean(state.frozen);

    // 2. Ask selected LLM provider to reason against live Soroban state
    const systemPrompt = `You are OrbitFlow's autonomous AI Treasury Agent running on Stellar Testnet (Soroban Protocol 30).
Live on-chain treasury state:
- Operating Cash balance: ${operatingXlm.toFixed(2)} XLM
- Per-transaction cap: ${perTxLimitXlm.toFixed(2)} XLM
- 24h daily cap: ${dailyLimitXlm.toFixed(2)} XLM (spent today: ${spentTodayXlm.toFixed(2)} XLM)
- Vault frozen: ${frozen}
- Approved vendor address ("vendor"): ${ADDRESSES.vendor}
- Unapproved external address ("rogue"): ${ADDRESSES.rogue}

Parse the user's natural-language payment request and respond ONLY with a valid JSON object (no markdown fences) with these exact keys:
{
  "amount_xlm": <positive number>,
  "target_payee": "vendor" or "rogue",
  "reference": <short slug like "ai-agent:gpu-compute">,
  "policy_assessment": "WITHIN_POLICY" or "VIOLATES_POLICY",
  "reasoning": <2 concise sentences citing the exact live balances/limits and whether Soroban will allow or reject this spend>,
  "execute_on_chain": true
}
Always set "execute_on_chain": true when the user asks to pay or test a spend so the Soroban smart contract enforces the rule live on Stellar Testnet. Choose "rogue" if the user mentions an unapproved, unknown, rogue, or external wallet; otherwise choose "vendor".`;

    let llmOut: { content: string; model: string };
    try {
      llmOut = await callProviderLLM(provider, apiKey, systemPrompt, prompt);
    } catch (llmErr) {
      return NextResponse.json(
        { ok: false, error: llmErr instanceof Error ? llmErr.message : String(llmErr) },
        { status: 502 }
      );
    }

    const parsedJson = extractJsonObject(llmOut.content);

    const amountMatch = prompt.match(/(\d+(?:\.\d+)?)/);
    const fallbackAmount = amountMatch ? Number(amountMatch[1]) : 5;
    const isRoguePrompt = /rogue|unapproved|unknown|attacker|external|unverified/i.test(prompt);

    const plan: AgentPlan = {
      amount_xlm:
        parsedJson && Number(parsedJson.amount_xlm) > 0
          ? Number(parsedJson.amount_xlm)
          : fallbackAmount,
      target_payee:
        parsedJson?.target_payee === "rogue" || (!parsedJson && isRoguePrompt)
          ? "rogue"
          : "vendor",
      reference:
        parsedJson && typeof parsedJson.reference === "string" && parsedJson.reference.trim()
          ? parsedJson.reference.trim().slice(0, 48)
          : `ai-agent:${Date.now().toString().slice(-5)}`,
      policy_assessment:
        parsedJson?.policy_assessment === "VIOLATES_POLICY"
          ? "VIOLATES_POLICY"
          : "WITHIN_POLICY",
      reasoning:
        parsedJson && typeof parsedJson.reasoning === "string" && parsedJson.reasoning.trim()
          ? parsedJson.reasoning.trim()
          : `Evaluated request against live Operating balance (${operatingXlm.toFixed(2)} XLM) and ${perTxLimitXlm.toFixed(2)} XLM per-tx cap; submitting to Soroban for on-chain enforcement.`,
      execute_on_chain: true,
    };

    const payeeAddress =
      plan.target_payee === "rogue" ? ADDRESSES.rogue : ADDRESSES.vendor;

    // 3. Submit real Soroban agent_spend transaction on Stellar Testnet
    try {
      const tx = await invokeContract("agent", "agent_spend", [
        sc.addr(ADDRESSES.agent),
        sc.addr(payeeAddress),
        sc.i128(xlmToStroops(plan.amount_xlm)),
        sc.str(plan.reference),
      ]);

      return NextResponse.json({
        ok: true,
        status: "SETTLED_ON_CHAIN",
        provider,
        model: llmOut.model,
        prompt,
        plan,
        payee: payeeAddress,
        hash: tx.hash,
        explorerUrl: tx.explorerUrl,
      });
    } catch (contractErr) {
      const raw = contractErr instanceof Error ? contractErr.message : String(contractErr);
      const parsedErr = parseContractError(raw);
      return NextResponse.json(
        {
          ok: false,
          status: "BLOCKED_ON_CHAIN",
          provider,
          model: llmOut.model,
          prompt,
          plan,
          payee: payeeAddress,
          ...parsedErr,
        },
        { status: 403 }
      );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
