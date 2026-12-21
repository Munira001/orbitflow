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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body.prompt || "").trim();
    if (!prompt) {
      return NextResponse.json(
        { ok: false, error: "Please enter an instruction for the AI Treasury Agent." },
        { status: 400 }
      );
    }

    const apiKey = process.env.ASI_ONE_API_KEY || process.env.ASI_ONE_API_KEY_NEW;
    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: "ASI_ONE_API_KEY is not configured on the server." },
        { status: 500 }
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

    // 2. Ask live LLM (ASI:One asi1-mini) to reason against live Soroban state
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

    const llmRes = await fetch("https://api.asi1.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "asi1-mini",
        temperature: 0.1,
        max_tokens: 260,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!llmRes.ok) {
      const errText = await llmRes.text();
      return NextResponse.json(
        { ok: false, error: `LLM API error (${llmRes.status}): ${errText.slice(0, 180)}` },
        { status: 502 }
      );
    }

    const llmJson = (await llmRes.json()) as {
      model?: string;
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = llmJson.choices?.[0]?.message?.content || "";
    const parsedJson = extractJsonObject(rawContent);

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
        model: llmJson.model || "asi1-mini",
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
          model: llmJson.model || "asi1-mini",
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
