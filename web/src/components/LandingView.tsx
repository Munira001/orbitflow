"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Lock,
  Moon,
  ShieldAlert,
  ShieldCheck,
  Sun,
} from "lucide-react";
import type { TreasuryResponse } from "@/types/treasury";
import {
  FreighterLogo,
  OrbitFlowLogo,
  SorobanLogo,
  StellarLogo,
  X402Logo,
} from "./BrandLogos";
import { WalletConnectButton } from "./WalletConnectButton";

interface LandingViewProps {
  data: TreasuryResponse | null;
  dark: boolean;
  onToggleDark: () => void;
  selectedPreset: "AiApp" | "Agency";
  onSelectPreset: (p: "AiApp" | "Agency") => void;
  onEnterApp: () => void;
  connectedAddress: string | null;
  walletMode: "sandbox" | "freighter";
  onConnectFreighter: (addr: string) => void;
  onUseSandbox: () => void;
}

const LIVE_FEED_EVENTS = [
  {
    id: "ev-1",
    tag: "x402 INCOMING",
    title: "Customer #1001 · Inference API",
    amount: "+20.00 XLM",
    detail: "Split 70% Op · 20% Yield · 10% Tax",
    status: "SETTLED" as const,
  },
  {
    id: "ev-2",
    tag: "AGENT SPEND",
    title: "Allowlisted Oracle Vendor",
    amount: "-12.00 XLM",
    detail: "Within 50 XLM per-tx Soroban cap",
    status: "SETTLED" as const,
  },
  {
    id: "ev-3",
    tag: "GUARDRAIL BLOCKED",
    title: "Rogue Agent Spend Attempt",
    amount: "95.00 XLM",
    detail: "Rejected on-chain · Error #8 PerTxLimit",
    status: "BLOCKED" as const,
  },
];

export function LandingView({
  data,
  dark,
  onToggleDark,
  selectedPreset,
  onSelectPreset,
  onEnterApp,
  connectedAddress,
  walletMode,
  onConnectFreighter,
  onUseSandbox,
}: LandingViewProps) {
  const [activeFeedIdx, setActiveFeedIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveFeedIdx((i) => (i + 1) % LIVE_FEED_EVENTS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const contractId =
    data?.contract_id || "CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6";
  const totalBalance = data?.state.balances_xlm.total ?? 108;
  const txCount = data?.state.tx_count ?? 3;
  const activeEvent = LIVE_FEED_EVENTS[activeFeedIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] dark:bg-[#0A0A0B] text-[#111113] dark:text-[#F4F4F5] relative overflow-hidden">
      {/* Subtle architectural hairline grid (Ramp Agents institutional aesthetic) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.38] dark:opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(161,161,170,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(161,161,170,0.18) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Top Navigation */}
      <header className="relative z-20 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-[#FAFAF9]/85 dark:bg-[#0A0A0B]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <OrbitFlowLogo className="w-7 h-7" />
            <span className="font-semibold tracking-tight text-[15px]">OrbitFlow</span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] text-zinc-600 dark:text-zinc-400">
              <StellarLogo className="w-3.5 h-3.5 text-zinc-800 dark:text-zinc-200" />
              STELLAR PROTOCOL 30
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <WalletConnectButton
              connectedAddress={connectedAddress}
              walletMode={walletMode}
              onConnectFreighter={onConnectFreighter}
              onUseSandbox={onUseSandbox}
            />
            <button
              onClick={onToggleDark}
              aria-label="Toggle color theme"
              className="p-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={onEnterApp}
              className="px-4 py-2 rounded-md text-xs font-medium bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B] hover:opacity-90 transition-opacity"
            >
              Open Treasury
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Hero */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-6 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-7"
          >
            <div className="flex flex-wrap items-center gap-2">
              <X402Logo />
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] text-zinc-600 dark:text-zinc-400">
                <SorobanLogo className="w-3.5 h-3.5" />
                Soroban Smart Treasury
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-[54px] font-semibold tracking-[-0.035em] leading-[1.04] text-[#111113] dark:text-[#FAFAFA]">
              Give your AI agents bank accounts with unbypassable limits.
            </h1>

            <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-lg leading-relaxed">
              Accept per-call <strong className="font-medium text-zinc-900 dark:text-zinc-200">x402</strong>{" "}
              payments into unique Stellar muxed addresses, automatically split revenue into
              operating, yield, and tax jars, and enforce hard on-chain spending caps.
            </p>

            {/* Preset Switcher */}
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Treasury Operating Preset
              </div>
              <div className="inline-grid grid-cols-2 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] shadow-sm">
                <button
                  onClick={() => onSelectPreset("AiApp")}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-all ${
                    selectedPreset === "AiApp"
                      ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  AI App Treasury (70/20/10)
                </button>
                <button
                  onClick={() => onSelectPreset("Agency")}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-all ${
                    selectedPreset === "Agency"
                      ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  Agency Treasury (60/25/15)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={onEnterApp}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-medium bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B] shadow-sm"
              >
                Open Live Treasury
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <a
                href={`https://stellar.expert/explorer/testnet/contract/${contractId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-md text-sm font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
              >
                <StellarLogo className="w-4 h-4" />
                Verify Contract
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          {/* Right Interactive Floating Ramp Agents Card Stack */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative"
          >
            {/* Floating Main Treasury Card */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#111113] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.12)] dark:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)] divide-y divide-zinc-200/80 dark:divide-zinc-800/80"
            >
              {/* Card Header */}
              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <OrbitFlowLogo className="w-6 h-6" />
                  <div>
                    <div className="text-xs font-semibold">OrbitFlow Vault · Testnet</div>
                    <div className="text-[11px] font-mono text-zinc-500">
                      {contractId.slice(0, 8)}…{contractId.slice(-8)}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  LIVE ON-CHAIN
                </span>
              </div>

              {/* Balance & Animated 3-Jar Distribution Bar */}
              <div className="p-5 space-y-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                      Total Treasury Balance
                    </div>
                    <div className="mt-1 text-3xl font-semibold font-mono tabular-nums tracking-tight">
                      {totalBalance.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      <span className="text-sm font-normal text-zinc-500">XLM</span>
                    </div>
                  </div>
                  <div className="text-right text-[11px] font-mono text-zinc-500">
                    <div>{txCount} settled txs</div>
                    <div>Protocol 30 Bell</div>
                  </div>
                </div>

                {/* Animated Split Allocation Bar */}
                <div className="space-y-2">
                  <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex gap-0.5">
                    <motion.div
                      animate={{ width: selectedPreset === "Agency" ? "60%" : "70%" }}
                      transition={{ duration: 0.45 }}
                      className="h-full bg-[#111113] dark:bg-[#F4F4F5]"
                    />
                    <motion.div
                      animate={{ width: selectedPreset === "Agency" ? "25%" : "20%" }}
                      transition={{ duration: 0.45 }}
                      className="h-full bg-emerald-600 dark:bg-emerald-500"
                    />
                    <motion.div
                      animate={{ width: selectedPreset === "Agency" ? "15%" : "10%" }}
                      transition={{ duration: 0.45 }}
                      className="h-full bg-zinc-400 dark:bg-zinc-600"
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-zinc-500">
                    <span>Operating {selectedPreset === "Agency" ? "60%" : "70%"}</span>
                    <span>Yield {selectedPreset === "Agency" ? "25%" : "20%"}</span>
                    <span>Tax {selectedPreset === "Agency" ? "15%" : "10%"}</span>
                  </div>
                </div>
              </div>

              {/* Animated Live Authorization Feed (Ramp Agents signature motion) */}
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <span>Live Soroban Policy Stream</span>
                  <div className="flex gap-1">
                    {LIVE_FEED_EVENTS.map((ev, idx) => (
                      <button
                        key={ev.id}
                        onClick={() => setActiveFeedIdx(idx)}
                        aria-label={`Show ${ev.tag}`}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === activeFeedIdx
                            ? "w-4 bg-[#111113] dark:bg-[#F4F4F5]"
                            : "w-1.5 bg-zinc-300 dark:bg-zinc-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-h-[76px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeEvent.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                        activeEvent.status === "SETTLED"
                          ? "border-zinc-200 dark:border-zinc-800 bg-[#FAFAF9] dark:bg-[#18181B]"
                          : "border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/25"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {activeEvent.status === "SETTLED" ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500">
                              {activeEvent.tag}
                            </span>
                          </div>
                          <div className="text-xs font-semibold truncate">{activeEvent.title}</div>
                          <div className="text-[11px] text-zinc-500 truncate">
                            {activeEvent.detail}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-mono font-semibold tabular-nums">
                          {activeEvent.amount}
                        </div>
                        <div
                          className={`text-[10px] font-mono ${
                            activeEvent.status === "SETTLED"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {activeEvent.status}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            {/* Secondary Floating Guardrail Pill */}
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="hidden sm:flex items-center justify-between gap-4 mt-4 px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#111113]/95 shadow-sm text-xs"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span className="font-medium">Agent Guardrails Active</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-500">
                <span>Per-Tx: {data?.state.agent_policy.per_tx_limit_xlm ?? 50} XLM</span>
                <span>·</span>
                <span>Daily: {data?.state.agent_policy.daily_limit_xlm ?? 150} XLM</span>
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Authentic Powered-By Brand Logo Strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-16 pt-8 border-t border-zinc-200/80 dark:border-zinc-800/80"
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-4">
            Built natively on Stellar 2026 infrastructure
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 text-zinc-600 dark:text-zinc-400">
            <div className="inline-flex items-center gap-2 text-xs font-semibold">
              <StellarLogo className="w-5 h-5 text-zinc-900 dark:text-zinc-100" />
              <span>Stellar Network</span>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold">
              <SorobanLogo className="w-4 h-4 text-zinc-900 dark:text-zinc-100" />
              <span>Soroban Protocol 30</span>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold">
              <X402Logo />
              <span>Agent Payment Rails</span>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold">
              <FreighterLogo className="w-4 h-4 text-zinc-900 dark:text-zinc-100" />
              <span>Freighter / Varial Wallet</span>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
