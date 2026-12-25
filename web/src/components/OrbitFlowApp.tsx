"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  CreditCard,
  LayoutDashboard,
  Lock,
  Moon,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Terminal,
  Unlock,
} from "lucide-react";
import type { ActivityProof, TreasuryResponse } from "@/types/treasury";
import { LandingView } from "./LandingView";
import { OrbitFlowLogo, SorobanLogo, StellarLogo, X402Logo } from "./BrandLogos";
import {
  WalletConnectButton,
  signWalletTransaction,
} from "./WalletConnectButton";

type TabId = "overview" | "receive" | "agent" | "ledger";

function fmtXlm(val: number): string {
  return val.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function shortAddr(addr: string): string {
  if (!addr || addr.length < 14) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-6)}`;
}

export function OrbitFlowApp() {
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<"landing" | "app">("landing");
  const [tab, setTab] = useState<TabId>("overview");
  const [selectedPreset, setSelectedPreset] = useState<"AiApp" | "Agency">("AiApp");

  // Connected Stellar wallet address (Freighter / Varial)
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);

  const [data, setData] = useState<TreasuryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [proofs, setProofs] = useState<ActivityProof[]>([]);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Split editor state
  const [opPct, setOpPct] = useState(70);
  const [yieldPct, setYieldPct] = useState(20);
  const [taxPct, setTaxPct] = useState(10);

  // Customer registration & x402 billing state
  const [newCustomerId, setNewCustomerId] = useState("1004");
  const [newCustomerLabel, setNewCustomerLabel] = useState("Enterprise AI Copilot");
  const [payCustomerId, setPayCustomerId] = useState(1001);
  const [payAmount, setPayAmount] = useState("25");
  const [x402Trace, setX402Trace] = useState<{
    challenge: unknown;
    settlement?: { hash: string; explorerUrl: string; amount_xlm: number };
    unlocked?: unknown;
  } | null>(null);

  // Agent policy state
  const [perTxCap, setPerTxCap] = useState("50");
  const [dailyCap, setDailyCap] = useState("150");
  const [customAgentAmount, setCustomAgentAmount] = useState("8");

  // Live LLM AI Treasury Agent state
  const [aiProvider, setAiProvider] = useState<"asi1" | "claude" | "openai" | "deepseek">("asi1");
  const [aiSessionKey, setAiSessionKey] = useState("");
  const [aiPrompt, setAiPrompt] = useState(
    "Pay Cloud GPU Vendor 5 XLM for x402 inference compute"
  );
  const [aiResult, setAiResult] = useState<{
    ok: boolean;
    status: string;
    model?: string;
    reasoning?: string;
    policy_assessment?: string;
    amount_xlm?: number;
    target_payee?: string;
    reference?: string;
    hash?: string;
    explorerUrl?: string;
    code?: string;
    message?: string;
    error?: string;
  } | null>(null);

  // Network mode (Testnet live; Mainnet ready to plug in via NEXT_PUBLIC_MAINNET_CONTRACT_ID)
  const [networkMode, setNetworkMode] = useState<"testnet" | "mainnet">("testnet");
  const mainnetContractId = process.env.NEXT_PUBLIC_MAINNET_CONTRACT_ID || "";

  // Ledger filter
  const [ledgerFilter, setLedgerFilter] = useState<"all" | "deposits" | "agent">("all");

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [dark]);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch("/api/treasury/state", { cache: "no-store" });
      const json: TreasuryResponse = await res.json();
      if (json.ok) {
        setData(json);
        setSelectedPreset(json.state.preset);
        setOpPct(Math.round(json.state.splits.operating_bps / 100));
        setYieldPct(Math.round(json.state.splits.yield_bps / 100));
        setTaxPct(Math.round(json.state.splits.tax_bps / 100));
        setPerTxCap(String(json.state.agent_policy.per_tx_limit_xlm));
        setDailyCap(String(json.state.agent_policy.daily_limit_xlm));
        if (json.customers.length > 0) {
          const maxId = Math.max(...json.customers.map((c) => c.customer_id));
          setNewCustomerId(String(maxId + 1));
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const addProof = (proof: Omit<ActivityProof, "id" | "timestamp">) => {
    setProofs((prev) => [
      {
        ...proof,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 14),
    ]);
  };

  const copyToClipboard = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedText(val);
    setTimeout(() => setCopiedText(null), 1500);
  };

  const applyPreset = async (preset: "AiApp" | "Agency") => {
    const nextOp = preset === "Agency" ? 60 : 70;
    const nextYield = preset === "Agency" ? 25 : 20;
    const nextTax = preset === "Agency" ? 15 : 10;
    setSelectedPreset(preset);
    setOpPct(nextOp);
    setYieldPct(nextYield);
    setTaxPct(nextTax);

    setBusyAction("splits");
    try {
      const res = await fetch("/api/treasury/splits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preset,
          operating_bps: nextOp * 100,
          yield_bps: nextYield * 100,
          tax_bps: nextTax * 100,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        addProof({
          title: `Switched to ${preset === "Agency" ? "Agencies & Freelancers" : "AI App"} Preset`,
          status: "SETTLED",
          detail: `On-chain split rules updated to ${nextOp}% / ${nextYield}% / ${nextTax}%`,
          hash: json.hash,
          explorerUrl: json.explorerUrl,
        });
        await fetchState();
      } else {
        addProof({
          title: "Split Update Rejected",
          status: "BLOCKED",
          detail: json.message || json.error || "Invalid split configuration",
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const saveCustomSplits = async () => {
    if (opPct + yieldPct + taxPct !== 100) {
      addProof({
        title: "Invalid Split Ratio",
        status: "BLOCKED",
        detail: `Percentages must total 100% (currently ${opPct + yieldPct + taxPct}%).`,
      });
      return;
    }
    setBusyAction("splits");
    try {
      const res = await fetch("/api/treasury/splits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preset: selectedPreset,
          operating_bps: opPct * 100,
          yield_bps: yieldPct * 100,
          tax_bps: taxPct * 100,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        addProof({
          title: "Updated Treasury Split Rules",
          status: "SETTLED",
          detail: `Operating ${opPct}% · Yield ${yieldPct}% · Tax ${taxPct}%`,
          hash: json.hash,
          explorerUrl: json.explorerUrl,
        });
        await fetchState();
      }
    } finally {
      setBusyAction(null);
    }
  };

  const toggleFreeze = async () => {
    if (!data) return;
    const nextFrozen = !data.state.frozen;
    setBusyAction("freeze");
    try {
      const res = await fetch("/api/treasury/freeze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frozen: nextFrozen }),
      });
      const json = await res.json();
      if (json.ok) {
        addProof({
          title: nextFrozen ? "Emergency Vault Freeze Activated" : "Vault Unfrozen",
          status: "SETTLED",
          detail: nextFrozen
            ? "All autonomous AI agent spending is halted on-chain."
            : "Autonomous AI agent spending resumed within policy limits.",
          hash: json.hash,
          explorerUrl: json.explorerUrl,
        });
        await fetchState();
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleRegisterCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction("customer");
    try {
      const res = await fetch("/api/treasury/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: Number(newCustomerId),
          label: newCustomerLabel,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        addProof({
          title: `Registered Customer #${json.customer_id}`,
          status: "SETTLED",
          detail: `${json.label} · Muxed ${shortAddr(json.muxed_address)}`,
          hash: json.hash,
          explorerUrl: json.explorerUrl,
        });
        setNewCustomerLabel("");
        await fetchState();
      } else {
        addProof({
          title: "Customer Registration Failed",
          status: "BLOCKED",
          detail: json.message || json.error,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleFundConnectedWallet = async () => {
    if (!connectedAddress) return;
    setBusyAction("friendbot");
    try {
      const res = await fetch(
        `https://friendbot.stellar.org?addr=${encodeURIComponent(connectedAddress)}`
      );
      if (res.ok) {
        addProof({
          title: "Connected Wallet Funded",
          status: "SETTLED",
          detail: `Friendbot sent 10,000 XLM to ${shortAddr(connectedAddress)}. You can now sign real x402 payments from your wallet.`,
        });
      } else {
        const text = await res.text();
        addProof({
          title: "Wallet Already Funded or Friendbot Busy",
          status: "SETTLED",
          detail: /createAccountAlreadyExist/i.test(text)
            ? `${shortAddr(connectedAddress)} is already funded on Stellar and ready to sign.`
            : "Friendbot returned a non-200 response; if already funded, you can sign immediately.",
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunWalletX402Payment = async () => {
    if (!connectedAddress) return;
    setBusyAction("x402-wallet");
    try {
      const challengeRes = await fetch(
        `/api/x402/inference?customer_id=${payCustomerId}&amount_xlm=${payAmount}`
      );
      const challengeJson = await challengeRes.json();
      setX402Trace({ challenge: challengeJson });

      const prepRes = await fetch("/api/x402/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payer: connectedAddress,
          customer_id: payCustomerId,
          amount_xlm: Number(payAmount),
          reference: `x402:wallet-${payCustomerId}`,
        }),
      });
      const prepJson = await prepRes.json();
      if (!prepJson.ok) {
        addProof({
          title: "Wallet Payment Preparation Failed",
          status: "BLOCKED",
          detail: prepJson.message || prepJson.error,
        });
        return;
      }

      const signedXdr = await signWalletTransaction(
        prepJson.xdr,
        connectedAddress,
        prepJson.networkPassphrase
      );

      const submitRes = await fetch("/api/x402/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signedXdr }),
      });
      const submitJson = await submitRes.json();
      if (!submitJson.ok) {
        addProof({
          title: "Wallet Transaction Rejected",
          status: "BLOCKED",
          detail: submitJson.message || submitJson.error,
        });
        return;
      }

      const unlockRes = await fetch(
        `/api/x402/inference?customer_id=${payCustomerId}&amount_xlm=${payAmount}`,
        { headers: { "PAYMENT-SIGNATURE": submitJson.hash } }
      );
      const unlockJson = await unlockRes.json();

      setX402Trace({
        challenge: challengeJson,
        settlement: {
          hash: submitJson.hash,
          explorerUrl: submitJson.explorerUrl,
          amount_xlm: Number(payAmount),
        },
        unlocked: unlockJson,
      });

      addProof({
        title: `Wallet-Signed x402 Payment Settled (${payAmount} XLM)`,
        status: "SETTLED",
        detail: `Signed by ${shortAddr(connectedAddress)} · Customer #${payCustomerId} · Auto-split into 3 jars on Stellar`,
        hash: submitJson.hash,
        explorerUrl: submitJson.explorerUrl,
      });
      await fetchState();
    } catch (err) {
      addProof({
        title: "Wallet Signing Cancelled or Failed",
        status: "BLOCKED",
        detail: err instanceof Error ? err.message : "Wallet signing was cancelled.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunX402Payment = async () => {
    setBusyAction("x402");
    try {
      const challengeRes = await fetch(
        `/api/x402/inference?customer_id=${payCustomerId}&amount_xlm=${payAmount}`
      );
      const challengeJson = await challengeRes.json();
      setX402Trace({ challenge: challengeJson });

      const payRes = await fetch("/api/x402/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: payCustomerId,
          amount_xlm: Number(payAmount),
          reference: `x402:cid-${payCustomerId}`,
        }),
      });
      const payJson = await payRes.json();
      if (!payJson.ok) {
        addProof({
          title: "x402 Settlement Rejected",
          status: "BLOCKED",
          detail: payJson.message || payJson.error,
        });
        return;
      }

      const unlockRes = await fetch(
        `/api/x402/inference?customer_id=${payCustomerId}&amount_xlm=${payAmount}`,
        { headers: { "X-Payment-Proof": payJson.hash } }
      );
      const unlockJson = await unlockRes.json();

      setX402Trace({
        challenge: challengeJson,
        settlement: {
          hash: payJson.hash,
          explorerUrl: payJson.explorerUrl,
          amount_xlm: Number(payAmount),
        },
        unlocked: unlockJson,
      });

      addProof({
        title: `x402 Payment Settled (${payAmount} XLM)`,
        status: "SETTLED",
        detail: `Customer #${payCustomerId} · Auto-split into Operating, Yield & Tax jars on Stellar`,
        hash: payJson.hash,
        explorerUrl: payJson.explorerUrl,
      });
      await fetchState();
    } finally {
      setBusyAction(null);
    }
  };

  const handleUpdatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction("policy");
    try {
      const res = await fetch("/api/treasury/policy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          per_tx_limit_xlm: Number(perTxCap),
          daily_limit_xlm: Number(dailyCap),
        }),
      });
      const json = await res.json();
      if (json.ok) {
        addProof({
          title: "Updated Agent Spending Policy",
          status: "SETTLED",
          detail: `Per-tx cap ${perTxCap} XLM · Daily cap ${dailyCap} XLM enforced on-chain`,
          hash: json.hash,
          explorerUrl: json.explorerUrl,
        });
        await fetchState();
      } else {
        addProof({
          title: "Policy Update Rejected",
          status: "BLOCKED",
          detail: json.message || json.error,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunAiAgent = async (overridePrompt?: string) => {
    const promptToRun = (overridePrompt ?? aiPrompt).trim();
    if (!promptToRun) return;
    if (overridePrompt) setAiPrompt(overridePrompt);
    setBusyAction("ai-agent");
    setAiResult(null);
    try {
      const res = await fetch("/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptToRun,
          provider: aiProvider,
          ...(aiProvider !== "asi1" && aiSessionKey.trim()
            ? { apiKey: aiSessionKey.trim() }
            : {}),
        }),
      });
      const json = await res.json();
      setAiResult({
        ok: Boolean(json.ok),
        status: json.status || (json.ok ? "SETTLED_ON_CHAIN" : "BLOCKED_ON_CHAIN"),
        model: json.model,
        reasoning: json.plan?.reasoning,
        policy_assessment: json.plan?.policy_assessment,
        amount_xlm: json.plan?.amount_xlm,
        target_payee: json.plan?.target_payee,
        reference: json.plan?.reference,
        hash: json.hash,
        explorerUrl: json.explorerUrl,
        code: json.code,
        message: json.message,
        error: json.error,
      });
      if (json.ok) {
        addProof({
          title: `AI Agent Settled (${json.plan?.amount_xlm} XLM via ${json.model || "asi1-mini"})`,
          status: "SETTLED",
          detail: json.plan?.reasoning || "AI agent executed allowed Soroban spend",
          hash: json.hash,
          explorerUrl: json.explorerUrl,
        });
        await fetchState();
      } else if (json.code) {
        addProof({
          title: `AI Agent Blocked On-Chain (${json.code})`,
          status: "BLOCKED",
          detail: json.message || "Rejected by Soroban smart contract",
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleAgentSpend = async (
    scenario: "valid" | "over_limit" | "unapproved_payee",
    amountXlm: number
  ) => {
    setBusyAction(`agent-${scenario}`);
    try {
      const res = await fetch("/api/treasury/agent-spend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario, amount_xlm: amountXlm }),
      });
      const json = await res.json();
      if (json.ok) {
        addProof({
          title: `Agent Spend Settled (${amountXlm} XLM)`,
          status: "SETTLED",
          detail: `Paid allowlisted x402 vendor ${shortAddr(json.payee)} out of Operating Cash`,
          hash: json.hash,
          explorerUrl: json.explorerUrl,
        });
        await fetchState();
      } else {
        addProof({
          title: `On-Chain Guardrail Blocked Spend (${json.code})`,
          status: "BLOCKED",
          detail: json.message || "Rejected by Soroban smart contract",
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  if (view === "landing") {
    return (
      <LandingView
        data={data}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        selectedPreset={selectedPreset}
        onSelectPreset={setSelectedPreset}
        onEnterDashboard={(initialTab) => {
          if (initialTab) setTab(initialTab);
          setView("app");
        }}
        connectedAddress={connectedAddress}
        onConnectWallet={(addr) => setConnectedAddress(addr)}
        onDisconnectWallet={() => setConnectedAddress(null)}
      />
    );
  }

  const filteredLedger = (data?.ledger || []).filter((e) => {
    if (ledgerFilter === "deposits") return e.kind === 0;
    if (ledgerFilter === "agent") return e.kind === 1;
    return true;
  });

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "agent", label: "AI Agents", icon: <CreditCard className="w-4 h-4" /> },
    { id: "receive", label: "x402 Billing", icon: <ArrowDownLeft className="w-4 h-4" /> },
    { id: "ledger", label: "Audit Ledger", icon: <Activity className="w-4 h-4" /> },
  ];

  const dailyUsedPct = data
    ? Math.min(
        100,
        Math.round(
          (data.state.agent_policy.spent_today_xlm /
            Math.max(1, data.state.agent_policy.daily_limit_xlm)) *
            100
        )
      )
    : 0;

  return (
    <div className="min-h-screen flex bg-[#F6F5F0] dark:bg-[#0D0D0D] text-[#0F0F0F] dark:text-[#F6F5F0]">
      {/* Slim Monochrome Left Sidebar — Midday 20% touch */}
      <aside className="w-60 shrink-0 hidden md:flex flex-col border-r border-[#E5E0D5] dark:border-zinc-800/80 bg-white dark:bg-[#141414]">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#E5E0D5] dark:border-zinc-800/80">
          <button
            onClick={() => setView("landing")}
            className="flex items-center gap-2 text-left text-[#0F0F0F] dark:text-white"
          >
            <OrbitFlowLogo className="w-4 h-4 text-[#0F0F0F] dark:text-[#FDDA24]" wordmarkClass="text-[15px] font-semibold tracking-tight" />
          </button>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400">
            <SorobanLogo className="w-3 h-3" />
            P30
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#F6F5F0] dark:bg-zinc-900 text-[#0F0F0F] dark:text-[#FDDA24] font-semibold"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
          <div className="flex items-center gap-2">
            <StellarLogo className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
            <X402Logo />
          </div>
          <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 space-y-1">
            <div className="flex items-center justify-between">
              <span>PROTOCOL</span>
              <span className="text-[#0F0F0F] dark:text-[#FDDA24] font-semibold">STELLAR P30</span>
            </div>
            {data && (
              <a
                href={data.contract_explorer_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between hover:underline"
              >
                <span>CONTRACT</span>
                <span className="inline-flex items-center gap-0.5">
                  {data.contract_id.slice(0, 5)}…{data.contract_id.slice(-4)}
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </a>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 px-4 sm:px-8 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-[#111113]/85 backdrop-blur flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-sm font-semibold truncate">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <div className="hidden sm:inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-[11px]">
              <button
                disabled={busyAction !== null}
                onClick={() => applyPreset("AiApp")}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${
                  selectedPreset === "AiApp"
                    ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                AI App
              </button>
              <button
                disabled={busyAction !== null}
                onClick={() => applyPreset("Agency")}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${
                  selectedPreset === "Agency"
                    ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                Agencies &amp; Freelancers
              </button>
            </div>

            <div
              className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-[11px]"
              role="group"
              aria-label="Stellar Network"
            >
              <button
                type="button"
                onClick={() => setNetworkMode("testnet")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-medium transition-colors ${
                  networkMode === "testnet"
                    ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Testnet
              </button>
              <button
                type="button"
                onClick={() => setNetworkMode("mainnet")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-medium transition-colors ${
                  networkMode === "mainnet"
                    ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    mainnetContractId ? "bg-emerald-500" : "bg-zinc-400 dark:bg-zinc-500"
                  }`}
                />
                Mainnet
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <WalletConnectButton
              connectedAddress={connectedAddress}
              onConnectWallet={(addr) => setConnectedAddress(addr)}
              onDisconnect={() => setConnectedAddress(null)}
              variant="emerald"
            />

            <button
              onClick={fetchState}
              disabled={loading || busyAction !== null}
              title="Refresh on-chain state"
              className="p-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>

            <button
              onClick={toggleFreeze}
              disabled={!data || busyAction !== null}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                data?.state.frozen
                  ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                  : "border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              }`}
            >
              {data?.state.frozen ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  {busyAction === "freeze" ? "Unfreezing…" : "Unfreeze"}
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  {busyAction === "freeze" ? "Freezing…" : "Freeze Vault"}
                </>
              )}
            </button>

            <button
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              className="p-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </header>

        {networkMode === "mainnet" && (
          <div className="px-4 sm:px-8 py-3 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50 dark:bg-[#141417] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Stellar Public Mainnet
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
                  {mainnetContractId ? "Contract Configured" : "Awaiting Mainnet Contract Deploy"}
                </span>
                <span className="text-zinc-500 font-mono text-[11px] truncate">
                  USDC SAC: CCW67…MI75 · RPC: mainnet.sorobanrpc.com
                </span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">
                {mainnetContractId
                  ? `Connected to Mainnet contract ${mainnetContractId}.`
                  : "Same Soroban contract deploys to Mainnet USDC via scripts/deploy-mainnet.sh once funded with XLM. Live transactions below currently settle on Stellar Testnet."}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setNetworkMode("testnet")}
                className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B] hover:opacity-90 transition-opacity"
              >
                Return to Live Testnet
              </button>
            </div>
          </div>
        )}

        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] px-2 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap ${
                tab === item.id
                  ? "border-[#111113] dark:border-white text-[#111113] dark:text-white"
                  : "border-transparent text-zinc-500"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>

        {/* Workspace Content with smooth Framer Motion transitions */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          <AnimatePresence>
            {proofs.length > 0 && (
              <motion.div
                key={proofs[0].id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`rounded-lg border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
                  proofs[0].status === "SETTLED"
                    ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200"
                    : "border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 text-red-950 dark:text-red-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {proofs[0].status === "SETTLED" ? (
                    <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                  )}
                  <div>
                    <span className="font-semibold">{proofs[0].title}</span>
                    <span className="mx-2 opacity-40">·</span>
                    <span className="opacity-85">{proofs[0].detail}</span>
                  </div>
                </div>
                {proofs[0].explorerUrl && (
                  <a
                    href={proofs[0].explorerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono underline underline-offset-2"
                  >
                    Verify on Stellar Expert
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {/* TAB 1: OVERVIEW */}
            {tab === "overview" && data && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                {/* Top Metric Strip */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-5">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Total On-Chain Treasury
                      </div>
                      <StellarLogo className="w-4 h-4 text-zinc-400" />
                    </div>
                    <div className="mt-2 text-3xl font-semibold font-mono tabular-nums tracking-tight">
                      {fmtXlm(data.state.balances_xlm.total)}{" "}
                      <span className="text-sm font-normal text-zinc-500">XLM</span>
                    </div>
                    <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-3">
                      <span>Received: {fmtXlm(data.state.total_received_xlm)} XLM</span>
                      <span>·</span>
                      <span>Agent Spent: {fmtXlm(data.state.total_agent_spent_xlm)} XLM</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Agent Daily Usage
                    </div>
                    <div className="mt-2 text-2xl font-semibold font-mono tabular-nums">
                      {fmtXlm(data.state.agent_policy.spent_today_xlm)}{" "}
                      <span className="text-xs font-normal text-zinc-500">
                        / {fmtXlm(data.state.agent_policy.daily_limit_xlm)}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${dailyUsedPct}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full bg-[#111113] dark:bg-[#F4F4F5]"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Contract Status
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          data.state.frozen ? "bg-red-500" : "bg-emerald-600 animate-pulse"
                        }`}
                      />
                      <span className="text-lg font-semibold">
                        {data.state.frozen ? "Frozen" : "Operational"}
                      </span>
                    </div>
                    <div className="mt-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                      {data.state.tx_count} verified ledger entries
                    </div>
                  </div>
                </div>

                {/* 3 Live Treasury Jars */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.15 }}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        Operating Cash
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900">
                        {data.state.splits.operating_bps / 100}%
                      </span>
                    </div>
                    <div className="mt-3 text-2xl font-semibold font-mono tabular-nums">
                      {fmtXlm(data.state.balances_xlm.operating)} XLM
                    </div>
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                      Active liquidity available for autonomous AI agent x402 vendor payments.
                    </p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.15 }}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        Yield Reserve
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300">
                        {data.state.splits.yield_bps / 100}% · ~4.8% APY
                      </span>
                    </div>
                    <div className="mt-3 text-2xl font-semibold font-mono tabular-nums">
                      {fmtXlm(data.state.balances_xlm.yield_reserve)} XLM
                    </div>
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                      Ring-fenced reserve isolated from agent keys; ready for Blend / DeFindex sweep.
                    </p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.15 }}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        Tax Vault
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900">
                        {data.state.splits.tax_bps / 100}%
                      </span>
                    </div>
                    <div className="mt-3 text-2xl font-semibold font-mono tabular-nums">
                      {fmtXlm(data.state.balances_xlm.tax_vault)} XLM
                    </div>
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                      Admin-only compliance jar automatically partitioned on every incoming payment.
                    </p>
                  </motion.div>
                </div>

                {/* On-Chain Split Rule Editor */}
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-sm font-semibold">Automated Split Rules (On-Chain)</h2>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Every incoming customer or x402 payment splits atomically inside Soroban.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <label className="flex items-center gap-1.5">
                        <span className="text-zinc-500">Operating</span>
                        <input
                          type="number"
                          value={opPct}
                          onChange={(e) => setOpPct(Number(e.target.value))}
                          className="w-16 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700 bg-transparent font-mono text-right"
                        />
                        %
                      </label>
                      <label className="flex items-center gap-1.5">
                        <span className="text-zinc-500">Yield</span>
                        <input
                          type="number"
                          value={yieldPct}
                          onChange={(e) => setYieldPct(Number(e.target.value))}
                          className="w-16 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700 bg-transparent font-mono text-right"
                        />
                        %
                      </label>
                      <label className="flex items-center gap-1.5">
                        <span className="text-zinc-500">Tax</span>
                        <input
                          type="number"
                          value={taxPct}
                          onChange={(e) => setTaxPct(Number(e.target.value))}
                          className="w-16 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700 bg-transparent font-mono text-right"
                        />
                        %
                      </label>
                      <button
                        onClick={saveCustomSplits}
                        disabled={busyAction !== null}
                        className="px-3.5 py-1.5 rounded-md font-medium bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B] hover:opacity-90 disabled:opacity-50"
                      >
                        {busyAction === "splits" ? "Saving…" : "Save On-Chain"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Recent On-Chain Activity Table */}
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Recent On-Chain Ledger Entries
                    </h2>
                    <button
                      onClick={() => setTab("ledger")}
                      className="text-xs text-zinc-600 dark:text-zinc-300 hover:underline"
                    >
                      View full ledger →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 font-mono">
                        <tr>
                          <th className="px-5 py-2.5 font-normal">ID</th>
                          <th className="px-5 py-2.5 font-normal">TYPE</th>
                          <th className="px-5 py-2.5 font-normal">REFERENCE</th>
                          <th className="px-5 py-2.5 font-normal text-right">AMOUNT</th>
                          <th className="px-5 py-2.5 font-normal text-right">
                            SPLIT (OP / YLD / TAX)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                        {data.ledger.slice(0, 6).map((entry) => (
                          <tr key={entry.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                            <td className="px-5 py-3 font-mono text-zinc-500">#{entry.id}</td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded font-mono text-[11px] ${
                                  entry.kind === 0
                                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
                                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                                }`}
                              >
                                {entry.kind === 0
                                  ? `IN · CID ${entry.customer_id}`
                                  : entry.kind === 1
                                  ? "AGENT SPEND"
                                  : "SWEEP"}
                              </span>
                            </td>
                            <td className="px-5 py-3 font-mono text-zinc-700 dark:text-zinc-300">
                              {entry.reference}
                            </td>
                            <td className="px-5 py-3 font-mono tabular-nums text-right font-medium">
                              {entry.kind === 0 ? "+" : "-"}
                              {fmtXlm(entry.amount_xlm)} XLM
                            </td>
                            <td className="px-5 py-3 font-mono tabular-nums text-right text-zinc-500">
                              {fmtXlm(entry.operating_delta_xlm)} / {fmtXlm(entry.yield_delta_xlm)}{" "}
                              / {fmtXlm(entry.tax_delta_xlm)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: RECEIVE & x402 BILLING */}
            {tab === "receive" && data && (
              <motion.div
                key="receive"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Live x402 Payment Runner */}
                  <div className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-6 space-y-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <X402Logo />
                        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          LIVE HTTP 402 PAYMENT FLOW · STELLAR SOROBAN
                        </span>
                      </div>
                      <h2 className="mt-2 text-base font-semibold">
                        Execute Real x402 Payment &amp; Auto-Split
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        Calls <code className="font-mono">/api/x402/inference</code> (returns HTTP
                        402 Payment Required), settles real XLM via Soroban{" "}
                        <code className="font-mono">receive_payment()</code>, and unlocks the API
                        response while splitting funds into your 3 jars.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono uppercase text-zinc-500 mb-1.5">
                          Customer / Endpoint Muxed ID
                        </label>
                        <select
                          value={payCustomerId}
                          onChange={(e) => setPayCustomerId(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs font-mono"
                        >
                          {data.customers.map((c) => (
                            <option
                              key={c.customer_id}
                              value={c.customer_id}
                              className="bg-white dark:bg-zinc-900"
                            >
                              #{c.customer_id} — {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono uppercase text-zinc-500 mb-1.5">
                          Payment Amount (XLM)
                        </label>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {connectedAddress ? (
                        <>
                          <button
                            onClick={handleRunWalletX402Payment}
                            disabled={busyAction !== null}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-xs font-medium bg-[#0F0F0F] text-white dark:bg-[#FDDA24] dark:text-[#0F0F0F] hover:opacity-90 disabled:opacity-50"
                          >
                            <Terminal className="w-3.5 h-3.5" />
                            {busyAction === "x402-wallet"
                              ? "Waiting for Wallet Signature & Finality…"
                              : `Sign & Pay with My Wallet (${payAmount} XLM)`}
                          </button>
                          <button
                            onClick={handleFundConnectedWallet}
                            disabled={busyAction !== null}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-md text-xs font-medium border border-[#E5E0D5] dark:border-zinc-700 hover:bg-[#F6F5F0] dark:hover:bg-zinc-900 disabled:opacity-50"
                          >
                            {busyAction === "friendbot"
                              ? "Funding via Friendbot…"
                              : "Fund Wallet (Friendbot)"}
                          </button>
                          <button
                            onClick={handleRunX402Payment}
                            disabled={busyAction !== null}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-md text-xs font-mono text-zinc-500 hover:text-[#0F0F0F] dark:hover:text-white disabled:opacity-50"
                          >
                            {busyAction === "x402" ? "Settling…" : "Use Demo Payer"}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={handleRunX402Payment}
                            disabled={busyAction !== null}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-xs font-medium bg-[#0F0F0F] text-white dark:bg-[#FDDA24] dark:text-[#0F0F0F] hover:opacity-90 disabled:opacity-50"
                          >
                            <Terminal className="w-3.5 h-3.5" />
                            {busyAction === "x402"
                              ? "Settling on Stellar (~5s)…"
                              : `Run Live x402 Payment (${payAmount} XLM)`}
                          </button>
                          <span className="text-[11px] text-zinc-500">
                            Or connect Albedo, xBull, or Varial in the top bar to sign directly from your own wallet.
                          </span>
                        </>
                      )}
                    </div>

                    {x402Trace && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAF9] dark:bg-[#0A0A0B] p-4 space-y-3 text-[11px] font-mono"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-500">1. HTTP 402 CHALLENGE</span>
                          <span className="text-amber-700 dark:text-amber-400">
                            402 PAYMENT REQUIRED
                          </span>
                        </div>
                        {x402Trace.settlement && (
                          <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-2">
                            <span className="text-zinc-500">2. STELLAR SETTLEMENT</span>
                            <a
                              href={x402Trace.settlement.explorerUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 underline"
                            >
                              {x402Trace.settlement.hash.slice(0, 12)}…
                              <ArrowUpRight className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                        {Boolean(x402Trace.unlocked) && (
                          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-2 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-zinc-500">3. UNLOCKED RESPONSE</span>
                              <span className="text-emerald-700 dark:text-emerald-400">200 OK</span>
                            </div>
                            <p className="text-zinc-700 dark:text-zinc-300 font-sans text-xs leading-relaxed">
                              {
                                (
                                  x402Trace.unlocked as {
                                    output?: { summary?: string };
                                  }
                                )?.output?.summary
                              }
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>

                  {/* Right: Register New Customer Muxed Address */}
                  <form
                    onSubmit={handleRegisterCustomer}
                    className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-6 space-y-4"
                  >
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        <SorobanLogo className="w-3.5 h-3.5" />
                        PROTOCOL 30 MUXED ADDRESSING
                      </div>
                      <h2 className="mt-1.5 text-base font-semibold">
                        Create Customer Deposit Address
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Register a new customer ID on-chain to issue a unique Stellar muxed address
                        backed by one Soroban contract.
                      </p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase text-zinc-500 mb-1">
                        Muxed Customer ID (u64)
                      </label>
                      <input
                        type="number"
                        required
                        value={newCustomerId}
                        onChange={(e) => setNewCustomerId(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase text-zinc-500 mb-1">
                        Customer / Endpoint Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Voice Agent API or Retainer #09"
                        value={newCustomerLabel}
                        onChange={(e) => setNewCustomerLabel(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={busyAction !== null}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900 disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {busyAction === "customer"
                        ? "Registering on Stellar…"
                        : "Register Muxed Customer On-Chain"}
                    </button>
                  </form>
                </div>

                {/* Registered Muxed Customer Accounts Table */}
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
                    <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Active Muxed Customer Deposit Addresses ({data.customers.length})
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-mono">
                        <tr>
                          <th className="px-5 py-2.5 font-normal">CID</th>
                          <th className="px-5 py-2.5 font-normal">LABEL</th>
                          <th className="px-5 py-2.5 font-normal">MUXED DEPOSIT ADDRESS (W…)</th>
                          <th className="px-5 py-2.5 font-normal text-right">PAYMENTS</th>
                          <th className="px-5 py-2.5 font-normal text-right">TOTAL SETTLED</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                        {data.customers.map((c) => (
                          <tr key={c.customer_id}>
                            <td className="px-5 py-3 font-mono text-zinc-500">#{c.customer_id}</td>
                            <td className="px-5 py-3 font-medium">{c.label}</td>
                            <td className="px-5 py-3 font-mono text-zinc-600 dark:text-zinc-300">
                              <button
                                onClick={() => copyToClipboard(c.muxed_address)}
                                className="inline-flex items-center gap-1.5 hover:text-zinc-950 dark:hover:text-white"
                              >
                                {c.muxed_address.slice(0, 10)}…{c.muxed_address.slice(-8)}
                                {copiedText === c.muxed_address ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3 opacity-60" />
                                )}
                              </button>
                            </td>
                            <td className="px-5 py-3 font-mono tabular-nums text-right">
                              {c.payment_count}
                            </td>
                            <td className="px-5 py-3 font-mono tabular-nums text-right font-medium">
                              {fmtXlm(c.total_paid_xlm)} XLM
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: AGENT CONTROLS */}
            {tab === "agent" && data && (
              <motion.div
                key="agent"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* Live LLM AI Treasury Agent */}
                <div className="lg:col-span-12 rounded-xl border border-[#E5E0D5] dark:border-zinc-800 bg-white dark:bg-[#111113] p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        LIVE LLM AI TREASURY AGENT · MULTI-PROVIDER + SOROBAN PROTOCOL 30
                      </div>
                      <h2 className="mt-1 text-base font-semibold">
                        Choose Your AI Agent &amp; Instruct It in Plain English
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Use built-in <strong>ASI:One</strong> (zero setup) or connect{" "}
                        <strong>Claude</strong>, <strong>OpenAI</strong>, or <strong>DeepSeek</strong>{" "}
                        with your own session key. The selected LLM reads live Stellar state
                        and executes a real Soroban <code className="font-mono">agent_spend</code>.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        {
                          label: "Pay 5 XLM (Valid)",
                          prompt: "Pay Cloud GPU Vendor 5 XLM for x402 inference compute",
                        },
                        {
                          label: "Try 95 XLM (Over-Limit)",
                          prompt: "Pay Cloud GPU Vendor 95 XLM for urgent cluster burst",
                        },
                        {
                          label: "Unknown Wallet (Blocked)",
                          prompt: "Send 5 XLM to an unapproved external wallet",
                        },
                      ].map((q) => (
                        <button
                          key={q.label}
                          type="button"
                          disabled={busyAction !== null}
                          onClick={() => handleRunAiAgent(q.prompt)}
                          className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-[#E5E0D5] dark:border-zinc-700 bg-[#F6F5F0] dark:bg-zinc-900 hover:bg-[#ECE8DD] dark:hover:bg-zinc-800 transition disabled:opacity-50"
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Provider Selector + Optional Session Key */}
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: "asi1" as const, label: "ASI:One (Built-in)", logo: "/logos/asi1.svg", mono: false },
                      { id: "claude" as const, label: "Claude", logo: "/logos/claude.svg", mono: false },
                      { id: "openai" as const, label: "OpenAI", logo: "/logos/openai.svg", mono: true },
                      { id: "deepseek" as const, label: "DeepSeek", logo: "/logos/deepseek.svg", mono: false },
                    ].map((p) => {
                      const active = aiProvider === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setAiProvider(p.id)}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                            active
                              ? "bg-[#0F0F0F] text-white border-[#0F0F0F] dark:bg-[#FDDA24] dark:text-[#0F0F0F] dark:border-[#FDDA24]"
                              : "bg-[#F6F5F0] dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-[#E5E0D5] dark:border-zinc-700 hover:bg-[#ECE8DD] dark:hover:bg-zinc-800"
                          }`}
                        >
                          <img
                            src={p.logo}
                            alt={p.label}
                            className={`w-4 h-4 object-contain rounded-xs ${
                              p.mono && active
                                ? "invert dark:invert-0"
                                : p.mono
                                ? "dark:invert"
                                : ""
                            }`}
                          />
                          <span>{p.label}</span>
                        </button>
                      );
                    })}
                    {aiProvider !== "asi1" && (
                      <input
                        type="password"
                        value={aiSessionKey}
                        onChange={(e) => setAiSessionKey(e.target.value)}
                        placeholder={`Paste ${aiProvider.toUpperCase()} API key (session only, never stored)`}
                        className="flex-1 min-w-[240px] px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs font-mono"
                      />
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleRunAiAgent();
                    }}
                    className="flex flex-col sm:flex-row gap-2.5"
                  >
                    <input
                      type="text"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="e.g. Pay Cloud GPU Vendor 5 XLM for inference compute"
                      className="flex-1 px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs font-mono"
                    />
                    <button
                      type="submit"
                      disabled={busyAction !== null || !aiPrompt.trim()}
                      className="px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#0F0F0F] hover:bg-[#262626] dark:bg-[#FDDA24] dark:hover:bg-[#f2cc12] text-white dark:text-[#0F0F0F] transition disabled:opacity-50 whitespace-nowrap"
                    >
                      {busyAction === "ai-agent" ? "Agent Reasoning & Settling…" : "Run Live AI Agent"}
                    </button>
                  </form>

                  {aiResult && (
                    <div
                      className={`p-4 rounded-lg border text-xs space-y-2 ${
                        aiResult.ok
                          ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20"
                          : "border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-mono font-semibold flex items-center gap-2">
                          <span>{aiResult.ok ? "SETTLED ON-CHAIN" : `BLOCKED ON-CHAIN${aiResult.code ? ` · ${aiResult.code}` : ""}`}</span>
                          {aiResult.model && (
                            <span className="px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 text-[10px] font-normal">
                              LLM: {aiResult.model}
                            </span>
                          )}
                        </div>
                        {aiResult.explorerUrl && (
                          <a
                            href={aiResult.explorerUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono underline hover:opacity-80"
                          >
                            Stellar Expert: {aiResult.hash?.slice(0, 12)}…
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      {aiResult.reasoning && (
                        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          <span className="font-semibold">AI Reasoning:</span> {aiResult.reasoning}
                        </p>
                      )}
                      {aiResult.message && !aiResult.ok && (
                        <p className="font-mono text-red-700 dark:text-red-400">
                          Soroban Enforcement: {aiResult.message}
                        </p>
                      )}
                      {aiResult.error && (
                        <p className="font-mono text-red-700 dark:text-red-400">{aiResult.error}</p>
                      )}
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleUpdatePolicy}
                  className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-6 space-y-5"
                >
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      SOROBAN SPENDING POLICY
                    </div>
                    <h2 className="mt-1 text-base font-semibold">AI Agent Spending Guardrails</h2>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Enforced directly inside the Soroban smart contract — even a compromised agent
                      key cannot exceed these caps.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#FAFAF9] dark:bg-[#18181B] border border-zinc-200/70 dark:border-zinc-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Agent Wallet</span>
                      <span className="font-mono">{shortAddr(data.state.agent_policy.agent)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Allowlisted x402 Vendor</span>
                      <span className="font-mono">{shortAddr(data.addresses.vendor)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Spent Today</span>
                      <span className="font-mono tabular-nums font-medium">
                        {fmtXlm(data.state.agent_policy.spent_today_xlm)} /{" "}
                        {fmtXlm(data.state.agent_policy.daily_limit_xlm)} XLM
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-zinc-500 mb-1">
                        Per-Tx Cap (XLM)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={perTxCap}
                        onChange={(e) => setPerTxCap(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-zinc-500 mb-1">
                        24h Daily Cap (XLM)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={dailyCap}
                        onChange={(e) => setDailyCap(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busyAction !== null}
                    className="w-full px-4 py-2 rounded-md text-xs font-medium bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B] hover:opacity-90 disabled:opacity-50"
                  >
                    {busyAction === "policy"
                      ? "Updating Policy On-Chain…"
                      : "Update Spending Limits On-Chain"}
                  </button>
                </form>

                <div className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-6 space-y-5">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      LIVE ON-CHAIN VERIFICATION
                    </div>
                    <h2 className="mt-1 text-base font-semibold">
                      Test Autonomous Agent Payments vs. On-Chain Blocks
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Every button submits a real signed transaction from the AI agent key to
                      Stellar.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-semibold">
                          1. Valid x402 Vendor Payment (Within Limits)
                        </div>
                        <div className="text-xs text-zinc-500 mt-0.5">
                          Agent pays allowlisted vendor out of Operating Cash jar.
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          value={customAgentAmount}
                          onChange={(e) => setCustomAgentAmount(e.target.value)}
                          className="w-16 px-2 py-1.5 rounded border border-zinc-200 dark:border-zinc-700 bg-transparent text-xs font-mono text-right"
                        />
                        <button
                          onClick={() => handleAgentSpend("valid", Number(customAgentAmount))}
                          disabled={busyAction !== null}
                          className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-[#0F0F0F] hover:bg-[#262626] dark:bg-[#FDDA24] dark:hover:bg-[#f2cc12] text-white dark:text-[#0F0F0F] disabled:opacity-50"
                        >
                          {busyAction === "agent-valid" ? "Settling…" : "Execute Spend"}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-semibold">
                          2. Rogue Over-Limit Spend ({Number(perTxCap) + 45} XLM)
                        </div>
                        <div className="text-xs text-zinc-500 mt-0.5">
                          Exceeds per-tx cap — Soroban rejects with{" "}
                          <code className="font-mono">PerTxLimitExceeded (#8)</code>.
                        </div>
                      </div>
                      <button
                        onClick={() => handleAgentSpend("over_limit", Number(perTxCap) + 45)}
                        disabled={busyAction !== null}
                        className="px-3.5 py-1.5 rounded-md text-xs font-medium border border-red-300 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50"
                      >
                        {busyAction === "agent-over_limit" ? "Testing…" : "Simulate Over-Limit"}
                      </button>
                    </div>

                    <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-semibold">
                          3. Prompt-Injection to Unknown Wallet (5 XLM)
                        </div>
                        <div className="text-xs text-zinc-500 mt-0.5">
                          Payee not on allowlist — Soroban rejects with{" "}
                          <code className="font-mono">PayeeNotAllowed (#7)</code>.
                        </div>
                      </div>
                      <button
                        onClick={() => handleAgentSpend("unapproved_payee", 5)}
                        disabled={busyAction !== null}
                        className="px-3.5 py-1.5 rounded-md text-xs font-medium border border-red-300 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50"
                      >
                        {busyAction === "agent-unapproved_payee"
                          ? "Testing…"
                          : "Simulate Unknown Payee"}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: AUDIT LEDGER */}
            {tab === "ledger" && data && (
              <motion.div
                key="ledger"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                {proofs.length > 0 && (
                  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
                      <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Live Session Verification Log (Settled &amp; Blocked Attempts)
                      </h2>
                    </div>
                    <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                      {proofs.map((p) => (
                        <div
                          key={p.id}
                          className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                                p.status === "SETTLED"
                                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
                                  : "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300"
                              }`}
                            >
                              {p.status}
                            </span>
                            <span className="font-medium">{p.title}</span>
                            <span className="text-zinc-500 hidden sm:inline">{p.detail}</span>
                          </div>
                          <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-500">
                            {p.explorerUrl && (
                              <a
                                href={p.explorerUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-zinc-800 dark:text-zinc-200 underline"
                              >
                                {p.hash?.slice(0, 8)}…
                                <ArrowUpRight className="w-3 h-3" />
                              </a>
                            )}
                            <span>{p.timestamp}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        On-Chain Soroban Ledger ({filteredLedger.length})
                      </h2>
                      <a
                        href={data.contract_explorer_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 underline"
                      >
                        Stellar Expert
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="inline-flex rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-[11px]">
                      {(["all", "deposits", "agent"] as const).map((f) => (
                        <button
                          key={f}
                          onClick={() => setLedgerFilter(f)}
                          className={`px-2.5 py-1 rounded capitalize ${
                            ledgerFilter === f
                              ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                              : "text-zinc-500"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-mono">
                        <tr>
                          <th className="px-5 py-2.5 font-normal">ID</th>
                          <th className="px-5 py-2.5 font-normal">TYPE</th>
                          <th className="px-5 py-2.5 font-normal">ACTOR</th>
                          <th className="px-5 py-2.5 font-normal">REFERENCE</th>
                          <th className="px-5 py-2.5 font-normal text-right">AMOUNT</th>
                          <th className="px-5 py-2.5 font-normal text-right">OP / YIELD / TAX</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                        {filteredLedger.map((entry) => (
                          <tr key={entry.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                            <td className="px-5 py-3 font-mono text-zinc-500">#{entry.id}</td>
                            <td className="px-5 py-3 font-mono text-[11px]">
                              {entry.kind === 0
                                ? `x402 IN · #${entry.customer_id}`
                                : entry.kind === 1
                                ? "AGENT SPEND"
                                : "JAR SWEEP"}
                            </td>
                            <td className="px-5 py-3 font-mono text-zinc-500">
                              {shortAddr(entry.actor)}
                            </td>
                            <td className="px-5 py-3 font-mono">{entry.reference}</td>
                            <td className="px-5 py-3 font-mono tabular-nums text-right font-medium">
                              {entry.kind === 0 ? "+" : "-"}
                              {fmtXlm(entry.amount_xlm)} XLM
                            </td>
                            <td className="px-5 py-3 font-mono tabular-nums text-right text-zinc-500">
                              {fmtXlm(entry.operating_delta_xlm)} / {fmtXlm(entry.yield_delta_xlm)}{" "}
                              / {fmtXlm(entry.tax_delta_xlm)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
