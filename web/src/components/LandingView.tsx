"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  Code2,
  Cpu,
  ExternalLink,
  Landmark,
  Moon,
  Shield,
  Sun,
  Terminal,
} from "lucide-react";
import type { TreasuryResponse } from "@/types/treasury";
import {
  AgentDotGlyph,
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
  onEnterDashboard: (initialTab?: "overview" | "receive" | "agent" | "ledger") => void;
  connectedAddress: string | null;
  onConnectWallet: (address: string) => void;
  onDisconnectWallet: () => void;
}

const AUDIT_FEED = [
  {
    title: "Agency Client #1002 Deposit",
    detail: "Auto-split 60/25/15 · +100.00 XLM",
    time: "just now",
    status: "settled",
  },
  {
    title: "x402 Inference Settled (RPC Verified)",
    detail: "HTTP 402 → Soroban · +20.00 XLM",
    time: "18s ago",
    status: "settled",
  },
  {
    title: "Agent Spend · Cloud GPU Vendor",
    detail: "Within per-tx cap · -12.00 XLM",
    time: "42s ago",
    status: "settled",
  },
  {
    title: "Blocked Unapproved Payee",
    detail: "Rejected on-chain · PayeeNotAllowed (#7)",
    time: "1m ago",
    status: "blocked",
  },
];

export function LandingView({
  data,
  dark,
  onToggleDark,
  selectedPreset,
  onSelectPreset,
  onEnterDashboard,
  connectedAddress,
  onConnectWallet,
  onDisconnectWallet,
}: LandingViewProps) {
  const [auditIdx, setAuditIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setAuditIdx((v) => (v + 1) % AUDIT_FEED.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  const state = data?.state;
  const totalBalance = state?.balances_xlm.total ?? 108;
  const operatingBal = state?.balances_xlm.operating ?? 72;
  const yieldBal = state?.balances_xlm.yield_reserve ?? 24;
  const taxBal = state?.balances_xlm.tax_vault ?? 12;

  const dailySpent = state?.agent_policy.spent_today_xlm ?? 12;
  const dailyLimit = state?.agent_policy.daily_limit_xlm ?? 150;
  const perTxLimit = state?.agent_policy.per_tx_limit_xlm ?? 50;
  const budgetPct = Math.min(
    100,
    Math.max(8, (dailySpent / Math.max(1, dailyLimit)) * 100)
  );

  const splitOp = selectedPreset === "Agency" ? 60 : 70;
  const splitYield = selectedPreset === "Agency" ? 25 : 20;
  const splitTax = selectedPreset === "Agency" ? 15 : 10;

  const contractShort = data?.contract_id
    ? `••${data.contract_id.slice(-4)}`
    : "••JCS6";

  const currentAudit = AUDIT_FEED[auditIdx];

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#18181B] dark:text-[#F4F4F5] transition-colors overflow-x-hidden">
      {/* Crisp Ramp-Style Sticky Header — Pure White + Forest Emerald & Warm Charcoal */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-[#09090B]/90 backdrop-blur-md">
        <div className="max-w-[1180px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-[#18181B] dark:text-white"
          >
            <OrbitFlowLogo className="w-5 h-5 text-[#047857] dark:text-emerald-400" />
          </button>

          <nav className="hidden md:flex items-center gap-6 text-[13px] text-zinc-500 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex items-center gap-1.5 text-[#18181B] dark:text-white font-medium"
            >
              <kbd className="font-mono text-[11px] text-zinc-400">[H]</kbd>
              Home
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("overview")}
              className="inline-flex items-center gap-1.5 hover:text-[#18181B] dark:hover:text-white transition"
            >
              <kbd className="font-mono text-[11px] text-zinc-400">[T]</kbd>
              Treasury
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("receive")}
              className="inline-flex items-center gap-1.5 hover:text-[#18181B] dark:hover:text-white transition"
            >
              <kbd className="font-mono text-[11px] text-zinc-400">[X]</kbd>
              x402 Billing
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("agent")}
              className="inline-flex items-center gap-1.5 hover:text-[#18181B] dark:hover:text-white transition"
            >
              <kbd className="font-mono text-[11px] text-zinc-400">[A]</kbd>
              AI Agents
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("ledger")}
              className="inline-flex items-center gap-1.5 hover:text-[#18181B] dark:hover:text-white transition"
            >
              <kbd className="font-mono text-[11px] text-zinc-400">[L]</kbd>
              Ledger
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <WalletConnectButton
              connectedAddress={connectedAddress}
              onConnectWallet={onConnectWallet}
              onDisconnect={onDisconnectWallet}
              variant="emerald"
            />
            <button
              type="button"
              onClick={onToggleDark}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg text-zinc-500 hover:text-[#18181B] dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* HERO — Pure White Architectural Grid + Balanced 4-Pillar Positioning */}
      <section className="relative border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: dark
              ? "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(24,24,27,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.035) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />

        <div className="relative max-w-[940px] mx-auto px-6 pt-20 pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full border border-emerald-200/90 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 mb-7"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#065F46] dark:text-emerald-300">
              <StellarLogo className="w-3.5 h-3.5" />
              Stellar Protocol 30
            </span>
            <span className="text-emerald-300 dark:text-emerald-800">·</span>
            <X402Logo className="h-3.5 text-[#18181B] dark:text-zinc-200" />
            <span className="text-emerald-300 dark:text-emerald-800">·</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#047857] dark:text-emerald-400">
              <SorobanLogo className="w-3.5 h-3.5" />
              Soroban
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-5xl sm:text-[62px] font-medium tracking-[-0.04em] leading-[1.04] text-[#18181B] dark:text-white"
          >
            Programmable business
            <br />
            treasury on{" "}
            <span className="text-[#047857] dark:text-emerald-400">Stellar</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mt-6 text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto"
          >
            Unique muxed client deposit addresses, automated 3-jar splits
            (Operating, Yield &amp; Tax), verified x402 billing, and on-chain AI
            agent spending guardrails — built for global agencies, SaaS teams,
            and AI apps.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => onEnterDashboard("overview")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-[14px] font-medium shadow-xs transition active:scale-[0.98]"
            >
              Open Treasury
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("receive")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-[#141416] border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-[#18181B] dark:text-white text-[14px] font-medium transition"
            >
              Launch x402 Billing
            </button>
          </motion.div>

          {/* Preset Switcher for Both Business Models */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-8 inline-flex items-center p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/90 dark:bg-[#121214] text-xs"
          >
            <button
              type="button"
              onClick={() => onSelectPreset("Agency")}
              className={`px-3.5 py-1.5 rounded-md font-medium transition ${
                selectedPreset === "Agency"
                  ? "bg-[#18181B] text-white dark:bg-emerald-600 dark:text-white shadow-xs"
                  : "text-zinc-500 hover:text-[#18181B] dark:hover:text-white"
              }`}
            >
              Agency Treasury (60 / 25 / 15)
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset("AiApp")}
              className={`px-3.5 py-1.5 rounded-md font-medium transition ${
                selectedPreset === "AiApp"
                  ? "bg-[#18181B] text-white dark:bg-emerald-600 dark:text-white shadow-xs"
                  : "text-zinc-500 hover:text-[#18181B] dark:hover:text-white"
              }`}
            >
              AI App Treasury (70 / 20 / 10)
            </button>
          </motion.div>

          {/* Elevated Original Colored Logo Dock */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <div className="flex items-center -space-x-2">
              {[
                { name: "Stellar", src: "/logos/stellar.svg", invertDark: false },
                { name: "x402", src: "/logos/x402.png", invertDark: true },
                { name: "Claude", src: "/logos/claude.svg", invertDark: false },
                { name: "Cursor", src: "/logos/cursor.svg", invertDark: true },
                { name: "Gemini", src: "/logos/googlegemini.svg", invertDark: false },
                { name: "Perplexity", src: "/logos/perplexity.svg", invertDark: false },
              ].map((logo, idx) => (
                <motion.div
                  key={logo.name}
                  whileHover={{ y: -5, scale: 1.08, zIndex: 20 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  title={logo.name}
                  style={{ zIndex: 10 - idx }}
                  className="relative w-11 h-11 rounded-xl bg-white dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_8px_20px_-6px_rgba(24,24,27,0.14)] flex items-center justify-center p-2 cursor-default"
                >
                  <img
                    src={logo.src}
                    alt={logo.name}
                    className={`w-6 h-6 object-contain ${
                      logo.invertDark ? "dark:invert" : ""
                    }`}
                  />
                </motion.div>
              ))}
            </div>
            <span className="text-[13px] text-zinc-500 dark:text-zinc-400">
              Native Stellar Protocol 30 rails, x402 billing &amp; AI agents
            </span>
          </motion.div>
        </div>
      </section>

      {/* SECTION 1 — Floating Live Treasury Vault Card + 4 Core Pillar Callouts */}
      <section className="max-w-[1140px] mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-400 mb-3">
            One Soroban Contract · Four Financial Rails
          </div>
          <h2 className="text-3xl sm:text-[42px] font-medium tracking-[-0.03em] text-[#18181B] dark:text-white">
            Collect, split, and spend under on-chain rules
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            Whether an agency client pays an invoice or an AI app settles an x402
            API call, OrbitFlow routes every payment automatically into your
            three treasury jars and enforces hard agent spending limits on Stellar.
          </p>
        </div>

        {/* Centerpiece Floating Live Treasury Vault Card + Left/Right Callout Pointers */}
        <div className="mt-16 grid lg:grid-cols-[1fr_420px_1fr] items-center gap-8 lg:gap-0">
          {/* Left Callouts */}
          <div className="hidden lg:flex flex-col justify-between h-[390px] pr-6 text-right">
            <div className="flex items-start justify-end gap-4">
              <div className="max-w-[235px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-400">
                  Muxed Deposits
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Every agency client or API customer gets a unique Protocol 30
                  deposit address (<span className="font-mono">M...</span>) with
                  zero memo errors.
                </p>
              </div>
              <div className="mt-2 flex items-center">
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
                <div className="w-2 h-2 rounded-full border border-[#047857] bg-white dark:bg-[#09090B]" />
              </div>
            </div>

            <div className="flex items-start justify-end gap-4">
              <div className="max-w-[235px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-400">
                  x402 Billing
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Real HTTP 402 payment challenges verified live on Stellar
                  Testnet Soroban RPC before unlocking responses.
                </p>
              </div>
              <div className="mt-2 flex items-center">
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
                <div className="w-2 h-2 rounded-full border border-[#047857] bg-white dark:bg-[#09090B]" />
              </div>
            </div>
          </div>

          {/* Center Floating Live Treasury Vault Card */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 shadow-[0_32px_70px_-24px_rgba(24,24,27,0.18)] dark:shadow-[0_32px_70px_-24px_rgba(0,0,0,0.8)]"
          >
            {/* Vault Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-900/60 flex items-center justify-center text-[#047857] dark:text-emerald-400">
                  <Landmark className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[16px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                    {selectedPreset === "Agency"
                      ? "Agency Treasury Vault"
                      : "AI App Treasury Vault"}
                  </div>
                  <div className="font-mono text-[11px] text-zinc-400">
                    Soroban {contractShort} · Live Testnet
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[#047857] dark:text-emerald-400 font-mono text-[10px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                Active
              </span>
            </div>

            {/* Total Balance + Live 3-Jar Split Bar */}
            <div className="mt-5 p-4 rounded-xl bg-zinc-50 dark:bg-[#18181B] border border-zinc-200/70 dark:border-zinc-800">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  Total Vault Balance
                </span>
                <span className="font-mono text-2xl font-semibold text-[#18181B] dark:text-white tabular-nums">
                  {totalBalance.toFixed(2)}{" "}
                  <span className="text-xs font-normal text-zinc-400">XLM</span>
                </span>
              </div>

              {/* Animated 3-Jar Split Bar */}
              <div className="mt-3 flex h-2 w-full rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-800 gap-0.5">
                <motion.div
                  layout
                  style={{ width: `${splitOp}%` }}
                  className="bg-[#18181B] dark:bg-white rounded-l-full"
                />
                <motion.div
                  layout
                  style={{ width: `${splitYield}%` }}
                  className="bg-[#047857] dark:bg-emerald-400"
                />
                <motion.div
                  layout
                  style={{ width: `${splitTax}%` }}
                  className="bg-zinc-400 dark:bg-zinc-600 rounded-r-full"
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                <div>
                  <div className="text-zinc-500">Operating ({splitOp}%)</div>
                  <div className="font-mono font-medium text-[#18181B] dark:text-zinc-100 tabular-nums">
                    {operatingBal.toFixed(1)} XLM
                  </div>
                </div>
                <div>
                  <div className="text-[#047857] dark:text-emerald-400">
                    Yield ({splitYield}%)
                  </div>
                  <div className="font-mono font-medium text-[#18181B] dark:text-zinc-100 tabular-nums">
                    {yieldBal.toFixed(1)} XLM
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500">Tax ({splitTax}%)</div>
                  <div className="font-mono font-medium text-[#18181B] dark:text-zinc-100 tabular-nums">
                    {taxBal.toFixed(1)} XLM
                  </div>
                </div>
              </div>
            </div>

            {/* Agent Guardrail Budget Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[12px]">
                <span className="inline-flex items-center gap-1.5 text-zinc-500">
                  <AgentDotGlyph className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
                  AI Agent Daily Budget
                </span>
                <span className="font-mono font-medium text-[#18181B] dark:text-zinc-100 tabular-nums">
                  {dailySpent.toFixed(0)} / {dailyLimit.toFixed(0)} XLM
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${budgetPct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#047857] dark:bg-emerald-400"
                />
              </div>
            </div>

            {/* Policy Checkmarks */}
            <div className="mt-4 space-y-2 text-[12.5px] text-zinc-700 dark:text-zinc-300">
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-[#047857] dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <span>Allowlisted vendors &amp; {perTxLimit.toFixed(0)} XLM per-tx cap</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-[#047857] dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <span>1-click on-chain Emergency Freeze switch</span>
              </div>
            </div>

            {/* Live Cycling Audit Trail */}
            <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 mb-2.5">
                Live Soroban Audit Trail
              </div>
              <div className="min-h-[42px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentAudit.title}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          currentAudit.status === "blocked"
                            ? "bg-rose-500"
                            : "bg-[#059669]"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#18181B] dark:text-zinc-100 truncate">
                          {currentAudit.title}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 truncate">
                          {currentAudit.detail}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] text-zinc-400 shrink-0">
                      {currentAudit.time}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Right Callouts */}
          <div className="hidden lg:flex flex-col justify-between h-[390px] pl-6 text-left">
            <div className="flex items-start gap-4">
              <div className="mt-2 flex items-center">
                <div className="w-2 h-2 rounded-full border border-[#047857] bg-white dark:bg-[#09090B]" />
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <div className="max-w-[235px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-400">
                  3-Jar Auto-Split
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Incoming revenue splits automatically into Operating Cash,
                  Yield Reserve, and Tax Vault on-chain.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="mt-2 flex items-center">
                <div className="w-2 h-2 rounded-full border border-[#047857] bg-white dark:bg-[#09090B]" />
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <div className="max-w-[235px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-400">
                  Agent Guardrails
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Soroban blocks over-limit or unapproved vendor spends before
                  a single stroop leaves Operating Cash.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — 01 · MUXED CLIENT DEPOSITS & 3-JAR TREASURY (Agencies + SaaS) */}
      <section className="max-w-[1140px] mx-auto px-6 py-20 border-t border-zinc-200/80 dark:border-zinc-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-400">
              01 · Muxed Deposits &amp; Auto-Splits
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.1] text-[#18181B] dark:text-white">
              One contract, unlimited client deposit addresses.
            </h3>
            <p className="text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              Give every agency client or SaaS customer their own Protocol 30
              muxed address. The moment payment lands, Soroban reconciles the
              exact client and splits funds into Operating, Yield Reserve, and
              Tax Vault automatically.
            </p>
            <button
              type="button"
              onClick={() => onEnterDashboard("overview")}
              className="inline-flex items-center gap-2 pt-2 text-[14px] font-medium text-[#047857] dark:text-emerald-400 hover:opacity-75 transition"
            >
              Open 3-Jar Treasury Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-[0_24px_56px_-20px_rgba(24,24,27,0.1)] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-400 font-medium">
                    <th className="px-5 py-3.5 font-medium">Client / Endpoint</th>
                    <th className="px-5 py-3.5 font-medium">Muxed Address</th>
                    <th className="px-5 py-3.5 font-medium text-right">Amount</th>
                    <th className="px-5 py-3.5 font-medium text-right">Split</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-[13px]">
                  <tr>
                    <td className="px-5 py-4">
                      <div className="font-medium text-[#18181B] dark:text-zinc-100">
                        Acme Design Retainer
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        Agency Client · #1002
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-[12px] text-zinc-500">
                      MA4X…1002
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-[#047857] dark:text-emerald-400 tabular-nums">
                      +100.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[11px] text-zinc-500">
                      60 / 25 / 15
                    </td>
                  </tr>

                  <tr>
                    <td className="px-5 py-4">
                      <div className="font-medium text-[#18181B] dark:text-zinc-100">
                        x402 Inference API
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        AI App Customer · #1001
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-[12px] text-zinc-500">
                      MA4X…1001
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-[#047857] dark:text-emerald-400 tabular-nums">
                      +20.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[11px] text-zinc-500">
                      70 / 20 / 10
                    </td>
                  </tr>

                  <tr>
                    <td className="px-5 py-4">
                      <div className="font-medium text-[#18181B] dark:text-zinc-100">
                        Cloud GPU Vendor
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        AI Agent Spend · Allowlisted
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-[12px] text-zinc-500">
                      GAQ2…IFTN
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-[#18181B] dark:text-zinc-100 tabular-nums">
                      -12.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[11px] text-[#047857] dark:text-emerald-400">
                      Verified
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 3 — 02 · x402 BILLING & STELLAR RAILS (Floating Medallions + Tilted Emerald/Charcoal Vault Card) */}
      <section className="max-w-[1140px] mx-auto px-6 py-24 border-t border-zinc-200/80 dark:border-zinc-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left: Floating Medallion Cluster + Brushed Charcoal/Emerald Vault Card */}
          <div className="lg:col-span-6 relative h-[350px] flex items-center justify-center select-none">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-2 left-[10%] sm:left-[15%] w-24 h-24 rounded-full bg-white dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_20px_40px_-14px_rgba(24,24,27,0.14)] flex flex-col items-center justify-center gap-1"
            >
              <img src="/logos/stellar.svg" alt="Stellar" className="w-8 h-8" />
              <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                Stellar
              </span>
            </motion.div>

            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{
                duration: 5.4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.6,
              }}
              className="absolute top-0 right-[10%] sm:right-[14%] w-24 h-24 rounded-full bg-white dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_20px_40px_-14px_rgba(24,24,27,0.14)] flex flex-col items-center justify-center gap-1"
            >
              <img
                src="/logos/x402.png"
                alt="x402"
                className="w-8 h-8 object-contain dark:invert"
              />
              <span className="font-mono text-[10px] font-bold text-[#18181B] dark:text-zinc-200">
                x402 v2
              </span>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{
                duration: 5.1,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.1,
              }}
              className="absolute bottom-2 left-[12%] sm:left-[18%] w-20 h-20 rounded-full bg-white dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_18px_36px_-14px_rgba(24,24,27,0.14)] flex items-center justify-center"
            >
              <div className="w-11 h-11 rounded-full bg-[#047857] text-white flex items-center justify-center font-mono text-[11px] font-bold">
                P30
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 11, 0] }}
              transition={{
                duration: 4.6,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.3,
              }}
              className="absolute bottom-0 right-[12%] sm:right-[16%] w-20 h-20 rounded-full bg-white dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_20px_40px_-14px_rgba(24,24,27,0.14)] flex items-center justify-center text-[#047857] dark:text-emerald-400"
            >
              <SorobanLogo className="w-8 h-8" />
            </motion.div>

            {/* Center Brushed Charcoal + Forest Emerald Floating OrbitFlow Vault Card */}
            <motion.div
              animate={{ y: [0, -6, 0], rotate: [1.5, 0.4, 1.5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-60 h-38 rounded-2xl bg-[#18181B] text-white border border-emerald-500/30 shadow-[0_28px_60px_-16px_rgba(4,120,87,0.35)] p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <OrbitFlowLogo
                  className="w-3.5 h-3.5 text-emerald-400"
                  wordmarkClass="text-[13px] font-semibold tracking-tight text-white"
                />
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  x402 Ready
                </span>
              </div>
              <div className="my-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  Soroban Treasury
                </div>
                <div className="font-mono text-lg font-semibold text-white tabular-nums">
                  {totalBalance.toFixed(2)} XLM
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                <span>TESTNET</span>
                <span className="text-emerald-300">
                  •••• {data?.contract_id ? data.contract_id.slice(-4) : "JCS6"}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Copy + Live x402 Protocol Preview */}
          <div className="lg:col-span-6 space-y-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-400">
              02 · Verified x402 Billing
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.1] text-[#18181B] dark:text-white">
              Instant HTTP 402 billing, verified on Stellar RPC.
            </h3>
            <p className="text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              Every paid API call returns an official{" "}
              <span className="font-mono text-[13px]">PAYMENT-REQUIRED</span>{" "}
              challenge, settles directly into your Soroban treasury contract,
              and verifies the Stellar transaction hash on-chain before unlocking.
            </p>

            <div className="rounded-xl bg-[#18181B] text-zinc-200 border border-zinc-800 p-4 font-mono text-[12px] space-y-1.5 shadow-lg">
              <div className="text-zinc-400">
                $ GET /api/x402/inference?customer_id=1001
              </div>
              <div className="text-amber-300">
                ← 402 Payment Required · 25 XLM · stellar:testnet
              </div>
              <div className="text-emerald-400">
                → PAYMENT-SIGNATURE: 7dae0fd4…66898 (RPC SUCCESS ✓)
              </div>
              <div className="text-zinc-300">
                ← 200 OK · Auto-split 70/20/10 into Treasury Jars
              </div>
            </div>

            <button
              type="button"
              onClick={() => onEnterDashboard("receive")}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#047857] dark:text-emerald-400 hover:opacity-75 transition"
            >
              Run live x402 settlement on Testnet
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4 — 03 · WALLETS, AGENTS & VERIFIABLE AUDIT LEDGER */}
      <section className="max-w-[1140px] mx-auto px-6 py-24 border-t border-zinc-200/80 dark:border-zinc-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-400">
              03 · Multi-Wallet &amp; Audit Ledger
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.1] text-[#18181B] dark:text-white">
              Connect any Stellar wallet. Verify every hash.
            </h3>
            <p className="text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              Powered by Stellar Wallets Kit (Freighter / Varial, LOBSTR, xBull,
              Albedo, Ledger, Hana, Rabet) and backed by a live Audit Ledger
              linking every deposit, split, and agent payment to Stellar Expert.
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button
                type="button"
                onClick={() => onEnterDashboard("agent")}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#047857] dark:text-emerald-400 hover:opacity-75 transition"
              >
                AI Agent Guardrails
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onEnterDashboard("ledger")}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#18181B] dark:text-white hover:opacity-75 transition"
              >
                Open Audit Ledger
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-3 gap-5 max-w-md mx-auto">
              {[
                { label: "Stellar", src: "/logos/stellar.svg", invertDark: false },
                { label: "x402", src: "/logos/x402.png", invertDark: true },
                { label: "Claude", src: "/logos/claude.svg", invertDark: false },
                { label: "Cursor", src: "/logos/cursor.svg", invertDark: true },
                { label: "Gemini", src: "/logos/googlegemini.svg", invertDark: false },
                { label: "Perplexity", src: "/logos/perplexity.svg", invertDark: false },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y: -5 }}
                  className="flex flex-col items-center justify-center gap-2.5 py-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200/90 dark:border-zinc-800 shadow-[0_10px_28px_-12px_rgba(24,24,27,0.08)] hover:border-emerald-300 dark:hover:border-emerald-800 transition"
                >
                  <img
                    src={item.src}
                    alt={item.label}
                    className={`w-7 h-7 object-contain ${
                      item.invertDark ? "dark:invert" : ""
                    }`}
                  />
                  <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                    {item.label}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-zinc-200/70 dark:border-zinc-800/70 flex items-center justify-center gap-8 font-mono text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />{" "}
                Soroban RPC
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />{" "}
                x402 v2
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />{" "}
                Wallets Kit
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <section className="border-t border-zinc-200/80 dark:border-zinc-800/80 py-20 text-center px-6">
        <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#18181B] dark:text-white">
          Ready to run your treasury on Stellar?
        </h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onEnterDashboard("overview")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-[14px] font-medium transition"
          >
            Open Treasury
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={
              data?.contract_explorer_url ||
              "https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6"
            }
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-[#141416] border border-zinc-200 dark:border-zinc-800 text-[#18181B] dark:text-white text-[14px] font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900 transition"
          >
            Verify Contract on Stellar Expert
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <footer className="max-w-[1140px] mx-auto mt-16 pt-8 border-t border-zinc-200/70 dark:border-zinc-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <OrbitFlowLogo
              className="w-4 h-4 text-[#047857] dark:text-emerald-400"
              wordmarkClass="text-[14px] font-semibold tracking-tight text-[#18181B] dark:text-white"
            />
            <span>· Built on Stellar Soroban Protocol 30</span>
          </div>
          <div className="flex items-center gap-5 font-mono text-[11px]">
            <span>Contract: {contractShort}</span>
            <span>x402-stellar-v2</span>
          </div>
        </footer>
      </section>
    </div>
  );
}
