"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  ExternalLink,
  Landmark,
  Moon,
  Shield,
  Sun,
} from "lucide-react";
import type { TreasuryResponse } from "@/types/treasury";
import {
  AgentDotGlyph,
  OrbitFlowLogo,
  SorobanLogo,
  StellarLogo,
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

const LIVE_EVENTS = [
  {
    title: "Agency Retainer · #1002",
    detail: "Auto-split 60/25/15 · +100.00 XLM",
    time: "just now",
    blocked: false,
  },
  {
    title: "x402 Inference · RPC Verified",
    detail: "HTTP 402 → Soroban · +20.00 XLM",
    time: "14s ago",
    blocked: false,
  },
  {
    title: "Agent Spend · Cloud GPU",
    detail: "Within 50 XLM cap · -12.00 XLM",
    time: "39s ago",
    blocked: false,
  },
  {
    title: "Unapproved Payee Blocked",
    detail: "Soroban PayeeNotAllowed (#7)",
    time: "1m ago",
    blocked: true,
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
  const [eventIdx, setEventIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setEventIdx((v) => (v + 1) % LIVE_EVENTS.length);
    }, 3000);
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
    Math.max(10, (dailySpent / Math.max(1, dailyLimit)) * 100)
  );

  const splitOp = selectedPreset === "Agency" ? 60 : 70;
  const splitYield = selectedPreset === "Agency" ? 25 : 20;
  const splitTax = selectedPreset === "Agency" ? 15 : 10;

  const contractShort = data?.contract_id
    ? `••${data.contract_id.slice(-4)}`
    : "••JCS6";

  const currentEvent = LIVE_EVENTS[eventIdx];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0A0B] text-[#18181B] dark:text-[#F4F4F5] transition-colors overflow-x-hidden">
      {/* Minimal Ramp-Style Navigation */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/75 dark:border-zinc-800/80 bg-white/90 dark:bg-[#0A0A0B]/90 backdrop-blur-md">
        <div className="max-w-[1160px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-[#18181B] dark:text-white"
          >
            <OrbitFlowLogo className="w-5 h-5" />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-[13px] text-zinc-500 dark:text-zinc-400">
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
              x402
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("agent")}
              className="inline-flex items-center gap-1.5 hover:text-[#18181B] dark:hover:text-white transition"
            >
              <kbd className="font-mono text-[11px] text-zinc-400">[A]</kbd>
              Agents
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

          <div className="flex items-center gap-2">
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

      {/* HERO — Pure Editorial Ramp Craft + Floating Animated Elements Visible Immediately Above the Fold */}
      <section className="relative border-b border-zinc-200/75 dark:border-zinc-800/80">
        {/* Crisp Architectural Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: dark
              ? "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(24,24,27,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.032) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="relative max-w-[1160px] mx-auto px-6 pt-16 pb-20">
          {/* Floating Left-Side Medallion + Live Card (Visible Above the Fold on Desktop) */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:flex items-center gap-2.5 absolute left-4 top-14 px-3 py-2 rounded-xl bg-white dark:bg-[#131316] border border-zinc-200/90 dark:border-zinc-800 shadow-[0_18px_40px_-14px_rgba(24,24,27,0.14)]"
          >
            <img src="/logos/stellar.svg" alt="Stellar" className="w-6 h-6" />
            <div className="text-left">
              <div className="text-[12px] font-medium text-[#18181B] dark:text-white leading-tight">
                Muxed #1002
              </div>
              <div className="font-mono text-[10px] text-zinc-400">
                +100.00 XLM · 60/25/15
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{
              duration: 5.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.7,
            }}
            className="hidden lg:flex items-center gap-2.5 absolute left-6 bottom-16 px-3 py-2 rounded-xl bg-white dark:bg-[#131316] border border-zinc-200/90 dark:border-zinc-800 shadow-[0_18px_40px_-14px_rgba(24,24,27,0.14)]"
          >
            <img
              src="/logos/x402.png"
              alt="x402"
              className="w-5 h-5 object-contain dark:invert"
            />
            <div className="text-left">
              <div className="text-[12px] font-medium text-[#18181B] dark:text-white leading-tight">
                HTTP 402 Verified
              </div>
              <div className="font-mono text-[10px] text-[#047857] dark:text-emerald-400">
                Soroban RPC · Ledger ✓
              </div>
            </div>
          </motion.div>

          {/* Floating Right-Side Medallion + Guardrail Card (Visible Above the Fold on Desktop) */}
          <motion.div
            animate={{ y: [0, -11, 0] }}
            transition={{
              duration: 5.1,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.4,
            }}
            className="hidden lg:flex items-center gap-2.5 absolute right-4 top-14 px-3 py-2 rounded-xl bg-white dark:bg-[#131316] border border-zinc-200/90 dark:border-zinc-800 shadow-[0_18px_40px_-14px_rgba(24,24,27,0.14)]"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              className="text-[#18181B] dark:text-white"
            >
              <AgentDotGlyph className="w-5 h-5" />
            </motion.div>
            <div className="text-left">
              <div className="text-[12px] font-medium text-[#18181B] dark:text-white leading-tight">
                Agent Guardrail
              </div>
              <div className="font-mono text-[10px] text-zinc-400">
                {dailySpent.toFixed(0)} / {dailyLimit.toFixed(0)} XLM daily
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 9, 0] }}
            transition={{
              duration: 4.6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.0,
            }}
            className="hidden lg:flex items-center gap-2.5 absolute right-6 bottom-16 px-3 py-2 rounded-xl bg-white dark:bg-[#131316] border border-zinc-200/90 dark:border-zinc-800 shadow-[0_18px_40px_-14px_rgba(24,24,27,0.14)]"
          >
            <span className="w-2 h-2 rounded-full bg-[#047857]" />
            <div className="text-left">
              <div className="text-[12px] font-medium text-[#18181B] dark:text-white leading-tight">
                Vault {contractShort}
              </div>
              <div className="font-mono text-[10px] text-zinc-400">
                {totalBalance.toFixed(2)} XLM live
              </div>
            </div>
          </motion.div>

          {/* Centered Editorial Hero Copy — Zero AI Pills, Zero Highlighted Buzzwords */}
          <div className="max-w-[560px] mx-auto text-center">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-5xl sm:text-[62px] font-medium tracking-[-0.045em] leading-[1.03] text-[#18181B] dark:text-white"
            >
              Business treasury for
              <br />
              the Stellar economy
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="mt-5 text-[16px] leading-relaxed text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto"
            >
              Muxed client deposit addresses, 3-jar auto-splits, verified x402
              billing, and on-chain AI agent limits. Built for agencies, SaaS
              teams, and AI apps on Soroban Protocol 30.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={() => onEnterDashboard("overview")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-[14px] font-medium transition active:scale-[0.98]"
              >
                Open Treasury
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onEnterDashboard("receive")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-[#18181B] dark:text-white text-[14px] font-medium transition"
              >
                Explore x402 Billing
              </button>
            </motion.div>

            {/* Elevated Original Brand Logo Dock */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5"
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
                    className="relative w-10 h-10 rounded-xl bg-white dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_8px_20px_-6px_rgba(24,24,27,0.14)] flex items-center justify-center p-2 cursor-default"
                  >
                    <img
                      src={logo.src}
                      alt={logo.name}
                      className={`w-5 h-5 object-contain ${
                        logo.invertDark ? "dark:invert" : ""
                      }`}
                    />
                  </motion.div>
                ))}
              </div>
              <span className="text-[12.5px] text-zinc-400">
                Stellar Protocol 30 · x402 v2 · AI Agents
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 1 — Ramp Centerpiece: Floating Live Treasury & Agent Card + 4 Annotated Callouts */}
      <section className="max-w-[1140px] mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-[40px] font-medium tracking-[-0.035em] text-[#18181B] dark:text-white">
            One vault for clients, jars, and agents
          </h2>
          <p className="mt-3.5 text-[15.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Switch between Agency (60/25/15) and AI App (70/20/10) treasury
            presets. Every deposit splits automatically and every agent payment
            is enforced on-chain.
          </p>

          <div className="mt-6 inline-flex items-center p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#131316] text-xs">
            <button
              type="button"
              onClick={() => onSelectPreset("Agency")}
              className={`px-3.5 py-1.5 rounded-md font-medium transition ${
                selectedPreset === "Agency"
                  ? "bg-[#18181B] text-white dark:bg-white dark:text-[#18181B]"
                  : "text-zinc-500 hover:text-[#18181B] dark:hover:text-white"
              }`}
            >
              Agency (60 / 25 / 15)
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset("AiApp")}
              className={`px-3.5 py-1.5 rounded-md font-medium transition ${
                selectedPreset === "AiApp"
                  ? "bg-[#18181B] text-white dark:bg-white dark:text-[#18181B]"
                  : "text-zinc-500 hover:text-[#18181B] dark:hover:text-white"
              }`}
            >
              AI App (70 / 20 / 10)
            </button>
          </div>
        </div>

        <div className="mt-14 grid lg:grid-cols-[1fr_410px_1fr] items-center gap-8 lg:gap-0">
          {/* Left Callouts */}
          <div className="hidden lg:flex flex-col justify-between h-[360px] pr-6 text-right">
            <div className="flex items-start justify-end gap-4">
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  Muxed Deposits
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  A unique Protocol 30 deposit address per client or API customer
                  with zero memo mistakes.
                </p>
              </div>
              <div className="mt-2 flex items-center">
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
                <div className="w-2 h-2 rounded-full border border-zinc-400 bg-white dark:bg-[#0A0A0B]" />
              </div>
            </div>

            <div className="flex items-start justify-end gap-4">
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  x402 Billing
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Official HTTP 402 challenges verified live against Stellar
                  Testnet Soroban RPC.
                </p>
              </div>
              <div className="mt-2 flex items-center">
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
                <div className="w-2 h-2 rounded-full border border-zinc-400 bg-white dark:bg-[#0A0A0B]" />
              </div>
            </div>
          </div>

          {/* Center Floating Live Treasury Vault Card */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 shadow-[0_32px_70px_-24px_rgba(24,24,27,0.16)] dark:shadow-[0_32px_70px_-24px_rgba(0,0,0,0.8)]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                  className="text-[#18181B] dark:text-white"
                >
                  <AgentDotGlyph className="w-5 h-5" />
                </motion.div>
                <span className="text-[17px] font-medium tracking-[-0.02em] text-[#18181B] dark:text-white">
                  {selectedPreset === "Agency"
                    ? "Agency Treasury"
                    : "AI App Treasury"}
                </span>
              </div>
              <div className="text-right">
                <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400">
                  Soroban Vault
                </div>
                <div className="font-mono text-[12px] text-zinc-600 dark:text-zinc-300">
                  {contractShort}
                </div>
              </div>
            </div>

            {/* Balance & Animated 3-Jar Split */}
            <div className="mt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-[12px] text-zinc-500">Total Balance</span>
                <span className="font-mono text-[18px] font-semibold text-[#18181B] dark:text-white tabular-nums">
                  {totalBalance.toFixed(2)} XLM
                </span>
              </div>

              <div className="mt-2.5 flex h-1.5 w-full rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-800 gap-0.5">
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

              <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px] font-mono">
                <div>
                  <span className="text-zinc-400">Op {splitOp}%</span>
                  <div className="text-[#18181B] dark:text-zinc-200">
                    {operatingBal.toFixed(1)} XLM
                  </div>
                </div>
                <div>
                  <span className="text-[#047857] dark:text-emerald-400">
                    Yield {splitYield}%
                  </span>
                  <div className="text-[#18181B] dark:text-zinc-200">
                    {yieldBal.toFixed(1)} XLM
                  </div>
                </div>
                <div>
                  <span className="text-zinc-400">Tax {splitTax}%</span>
                  <div className="text-[#18181B] dark:text-zinc-200">
                    {taxBal.toFixed(1)} XLM
                  </div>
                </div>
              </div>
            </div>

            {/* Agent Policy Checkmarks */}
            <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2 text-[13px] text-zinc-700 dark:text-zinc-300">
              <div className="flex items-center justify-between text-[12px] mb-1">
                <span className="text-zinc-500">Agent Daily Budget</span>
                <span className="font-mono text-[#18181B] dark:text-zinc-200 tabular-nums">
                  {dailySpent.toFixed(0)} of {dailyLimit.toFixed(0)} XLM
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${budgetPct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#047857] dark:bg-emerald-400"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-[#047857] dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <span>Allowlisted vendors only</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-[#047857] dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <span>Blocked above {perTxLimit.toFixed(0)} XLM per tx</span>
              </div>
            </div>

            {/* Live Cycling Audit Trail */}
            <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 mb-2">
                Audit trail
              </div>
              <div className="min-h-[40px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentEvent.title}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          currentEvent.blocked ? "bg-rose-500" : "bg-[#047857]"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#18181B] dark:text-zinc-100 truncate">
                          {currentEvent.title}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 truncate">
                          {currentEvent.detail}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] text-zinc-400 shrink-0">
                      {currentEvent.time}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Right Callouts */}
          <div className="hidden lg:flex flex-col justify-between h-[360px] pl-6 text-left">
            <div className="flex items-start gap-4">
              <div className="mt-2 flex items-center">
                <div className="w-2 h-2 rounded-full border border-zinc-400 bg-white dark:bg-[#0A0A0B]" />
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  3-Jar Auto-Split
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Incoming payments split automatically into Operating, Yield
                  Reserve, and Tax Vault on-chain.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="mt-2 flex items-center">
                <div className="w-2 h-2 rounded-full border border-zinc-400 bg-white dark:bg-[#0A0A0B]" />
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  Agent Guardrails
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Per-tx caps, daily budgets, and 1-click Emergency Freeze
                  enforced directly by Soroban.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — 01 · CLIENT DEPOSITS & AGENT ATTRIBUTION TABLE */}
      <section className="max-w-[1140px] mx-auto px-6 py-20 border-t border-zinc-200/75 dark:border-zinc-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
              01 · Deposits &amp; Attribution
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.035em] leading-[1.1] text-[#18181B] dark:text-white">
              Every client and agent, reconciled on-chain.
            </h3>
            <p className="text-[15px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              Issue unique Protocol 30 muxed addresses for agency retainers or
              SaaS customers, and attribute every autonomous agent payment from
              request to Stellar Explorer hash.
            </p>
            <button
              type="button"
              onClick={() => onEnterDashboard("ledger")}
              className="inline-flex items-center gap-2 pt-2 text-[14px] font-medium text-[#18181B] dark:text-white hover:opacity-70 transition"
            >
              Inspect Audit Ledger
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-[0_24px_56px_-20px_rgba(24,24,27,0.09)] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-400">
                    <th className="px-5 py-3.5 font-medium">Counterparty</th>
                    <th className="px-5 py-3.5 font-medium">Rail</th>
                    <th className="px-5 py-3.5 font-medium text-right">Amount</th>
                    <th className="px-5 py-3.5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-[13px]">
                  <tr>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                          <Landmark className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                        </span>
                        <div>
                          <div className="font-medium text-[#18181B] dark:text-zinc-100">
                            Acme Design Retainer
                          </div>
                          <div className="font-mono text-[11px] text-zinc-400">
                            Muxed #1002 · 60/25/15 split
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-[12px] text-zinc-500">
                      Protocol 30
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-[#047857] dark:text-emerald-400">
                      +100.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[11px] text-zinc-500">
                      Settled
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                          <img
                            src="/logos/x402.png"
                            alt="x402"
                            className="w-4 h-4 object-contain dark:invert"
                          />
                        </span>
                        <div>
                          <div className="font-medium text-[#18181B] dark:text-zinc-100">
                            x402 Inference Endpoint
                          </div>
                          <div className="font-mono text-[11px] text-zinc-400">
                            Customer #1001 · RPC verified
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-[12px] text-zinc-500">
                      x402 v2
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-[#047857] dark:text-emerald-400">
                      +20.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[11px] text-zinc-500">
                      Settled
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                          <Shield className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="font-medium text-[#18181B] dark:text-zinc-100">
                            Unapproved Payee
                          </div>
                          <div className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                            PayeeNotAllowed (#7)
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-[12px] text-zinc-500">
                      Soroban
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-rose-600 dark:text-rose-400 line-through">
                      80.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[11px] text-rose-600 dark:text-rose-400">
                      Blocked
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — 02 · FLOATING MEDALLIONS + TILTED VAULT CARD */}
      <section className="max-w-[1140px] mx-auto px-6 py-24 border-t border-zinc-200/75 dark:border-zinc-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative h-[340px] flex items-center justify-center select-none">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-2 left-[10%] sm:left-[16%] w-24 h-24 rounded-full bg-zinc-50 dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_20px_40px_-14px_rgba(24,24,27,0.14)] flex flex-col items-center justify-center gap-1"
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
              className="absolute top-0 right-[10%] sm:right-[14%] w-24 h-24 rounded-full bg-zinc-50 dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_20px_40px_-14px_rgba(24,24,27,0.14)] flex flex-col items-center justify-center gap-1"
            >
              <img
                src="/logos/x402.png"
                alt="x402"
                className="w-8 h-8 object-contain dark:invert"
              />
              <span className="font-mono text-[10px] font-bold text-[#18181B] dark:text-zinc-200">
                x402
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
              className="absolute bottom-2 left-[12%] sm:left-[18%] w-20 h-20 rounded-full bg-zinc-50 dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_18px_36px_-14px_rgba(24,24,27,0.14)] flex items-center justify-center"
            >
              <div className="w-10 h-10 rounded-full bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] flex items-center justify-center font-mono text-[10px] font-bold">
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
              className="absolute bottom-0 right-[12%] sm:right-[16%] w-20 h-20 rounded-full bg-zinc-50 dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_20px_40px_-14px_rgba(24,24,27,0.14)] flex items-center justify-center text-[#047857] dark:text-emerald-400"
            >
              <SorobanLogo className="w-8 h-8" />
            </motion.div>

            <motion.div
              animate={{ y: [0, -6, 0], rotate: [1.5, 0.4, 1.5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-60 h-36 rounded-2xl bg-[#18181B] text-white border border-zinc-700/80 shadow-[0_28px_60px_-16px_rgba(24,24,27,0.35)] p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <OrbitFlowLogo
                  className="w-3.5 h-3.5 text-emerald-400"
                  wordmarkClass="text-[13px] font-semibold tracking-tight text-white"
                />
                <StellarLogo className="w-4 h-4 text-zinc-400" />
              </div>
              <div className="flex items-end justify-between font-mono">
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-zinc-400">
                    Soroban Vault
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {totalBalance.toFixed(2)} XLM
                  </div>
                </div>
                <span className="text-[12px] text-emerald-400">
                  •••• {data?.contract_id ? data.contract_id.slice(-4) : "JCS6"}
                </span>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
              02 · Verified x402 &amp; Wallets Kit
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.035em] leading-[1.1] text-[#18181B] dark:text-white">
              Move money safely across Stellar rails.
            </h3>
            <p className="text-[15px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              Settle HTTP 402 requests directly on Stellar Testnet with live
              Soroban RPC proof verification, and connect any Stellar wallet
              (Freighter / Varial, LOBSTR, xBull, Albedo, Ledger, Hana, Rabet).
            </p>
            <button
              type="button"
              onClick={() => onEnterDashboard("receive")}
              className="inline-flex items-center gap-2 pt-2 text-[14px] font-medium text-[#18181B] dark:text-white hover:opacity-70 transition"
            >
              Test live x402 settlement
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* CLEAN FOOTER */}
      <section className="border-t border-zinc-200/75 dark:border-zinc-800/80 py-20 text-center px-6">
        <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#18181B] dark:text-white">
          Get started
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 text-[#18181B] dark:text-white text-[14px] font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900 transition"
          >
            Stellar Expert
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <footer className="max-w-[1140px] mx-auto mt-16 pt-8 border-t border-zinc-200/70 dark:border-zinc-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <OrbitFlowLogo
              className="w-4 h-4 text-[#18181B] dark:text-white"
              wordmarkClass="text-[14px] font-semibold tracking-tight text-[#18181B] dark:text-white"
            />
            <span>· Stellar Soroban Protocol 30</span>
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
