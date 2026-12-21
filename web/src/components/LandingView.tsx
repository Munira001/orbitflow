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
    <div className="min-h-screen bg-[#F6F5F0] dark:bg-[#0D0D0D] text-[#0F0F0F] dark:text-[#F6F5F0] transition-colors overflow-x-hidden">
      {/* Floating Centered Pill Header */}
      <div className="sticky top-0 z-30 pt-4 px-4">
        <header className="max-w-[820px] mx-auto px-3.5 h-13 py-2 rounded-2xl border border-[#E5E0D5] dark:border-zinc-800 bg-white/90 dark:bg-[#141414]/90 backdrop-blur-md shadow-[0_8px_30px_-12px_rgba(15,15,15,0.08)] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="pl-1.5 text-[#0F0F0F] dark:text-white"
          >
            <OrbitFlowLogo className="w-4 h-4 text-[#0F0F0F] dark:text-[#FDDA24]" />
          </button>

          <nav className="hidden md:flex items-center gap-1.5 text-[13px] text-zinc-600 dark:text-zinc-400">
            <a
              href="#how-it-works"
              className="px-3 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-[#18181B] dark:hover:text-white transition font-medium"
            >
              How it works
            </a>
            {[
              { label: "Treasury", tab: "overview" as const },
              { label: "x402 Billing", tab: "receive" as const },
              { label: "AI Agents", tab: "agent" as const },
              { label: "Ledger", tab: "ledger" as const },
            ].map((item) => (
              <button
                key={item.tab}
                type="button"
                onClick={() => onEnterDashboard(item.tab)}
                className="px-3 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-[#18181B] dark:hover:text-white transition font-medium"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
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
        </header>
      </div>

      {/* HERO — Stellar Warm Beige + Floating Concentric Orbital Rings & Drifting Nodes */}
      <section className="relative overflow-hidden border-b border-[#E5E0D5] dark:border-zinc-800/80">
        {/* Original Floating Stellar Orbital Rings & Drifting Gold/Sand Nodes (Zero Ribbon) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          {/* Large Slow-Drifting Outer Orbit Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
            className="absolute -right-44 -top-44 w-[680px] h-[680px] rounded-full border border-[#DFD8C8] dark:border-zinc-800/70"
          >
            <div className="absolute top-20 left-16 w-3.5 h-3.5 rounded-full bg-[#FDDA24] shadow-[0_0_24px_4px_rgba(253,218,36,0.55)]" />
            <div className="absolute bottom-28 right-12 w-2.5 h-2.5 rounded-full bg-[#0F0F0F]/70 dark:bg-white/60" />
          </motion.div>

          {/* Medium Counter-Rotating Orbit Ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
            className="absolute -right-20 -top-20 w-[480px] h-[480px] rounded-full border border-dashed border-[#D8D0BE] dark:border-zinc-800/60"
          >
            <div className="absolute bottom-14 left-12 w-3 h-3 rounded-full bg-[#0F0F0F] dark:bg-[#FDDA24]" />
          </motion.div>

          {/* Soft Warm Sand & Stellar Gold Floating Depth Orbs */}
          <motion.div
            animate={{ y: [0, -18, 0], x: [0, 10, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-[-90px] bottom-[-90px] w-[360px] h-[360px] rounded-full bg-[#EAE3D2]/80 dark:bg-[#FDDA24]/5 blur-3xl"
          />
          <motion.div
            animate={{ y: [0, 14, 0], x: [0, -10, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="absolute right-[18%] top-[12%] w-[260px] h-[260px] rounded-full bg-[#FDDA24]/18 dark:bg-[#FDDA24]/8 blur-3xl"
          />
        </div>

        <div className="relative max-w-[1160px] mx-auto px-6 pt-16 pb-24 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column — Editorial Headline, Actions & Original Logo Dock */}
          <div className="lg:col-span-6 space-y-6">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-5xl sm:text-[58px] font-semibold tracking-[-0.04em] leading-[1.03] text-[#18181B] dark:text-white"
            >
              Business treasury
              <br />
              for Stellar &amp; agents.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-[16px] leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-lg"
            >
              Unique Protocol 30 muxed client deposit addresses, automated 3-jar
              splits (Operating, Yield &amp; Tax), RPC-verified x402 billing, and
              on-chain AI agent limits — built for global agencies, SaaS teams,
              and AI apps.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={() => onEnterDashboard("overview")}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0F0F0F] hover:bg-[#262626] dark:bg-[#FDDA24] dark:hover:bg-[#f2cc12] text-white dark:text-[#0F0F0F] text-[14px] font-medium shadow-[0_12px_28px_-8px_rgba(15,15,15,0.35)] transition active:scale-[0.98]"
              >
                <ArrowRight className="w-4 h-4" />
                Open Treasury
              </button>
              <button
                type="button"
                onClick={() => onEnterDashboard("receive")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/95 dark:bg-[#141417] border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-[#18181B] dark:text-white text-[14px] font-medium shadow-xs transition"
              >
                Try live x402 billing
              </button>
            </motion.div>

            {/* Elevated Original Brand Logo Dock */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="pt-3 flex flex-wrap items-center gap-4"
            >
              <div className="flex items-center -space-x-2">
                {[
                  { name: "Stellar", src: "/logos/stellar.svg", invertDark: false },
                  { name: "x402", src: "/logos/x402.png", invertDark: true },
                  { name: "Devin", src: "/logos/devin.svg", invertDark: false },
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
                    className="relative w-11 h-11 rounded-xl bg-white dark:bg-[#17171A] border border-zinc-200/90 dark:border-zinc-800 shadow-[0_10px_24px_-8px_rgba(24,24,27,0.16)] flex items-center justify-center p-2 cursor-default"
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
                Works with Stellar Protocol 30, x402 &amp; AI agents
              </span>
            </motion.div>
          </div>

          {/* Right Column — Floating Live Brushed-Charcoal Treasury & x402 Card + Floating Mini Pill */}
          <div className="lg:col-span-6 relative">
            <div className="mb-2.5 flex items-center justify-between text-[12px] text-zinc-500 dark:text-zinc-400 px-1">
              <span className="inline-flex items-center gap-1.5">
                Live · settled in
                <img src="/logos/stellar.svg" alt="Stellar" className="w-3.5 h-3.5" />
                <strong className="font-medium text-[#18181B] dark:text-zinc-200">
                  XLM
                </strong>{" "}
                on Stellar Testnet
              </span>
              <span className="font-mono text-[11px] text-[#0F0F0F] dark:text-[#FDDA24]">
                {contractShort}
              </span>
            </div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              className="rounded-2xl bg-[#141416] text-zinc-100 border border-zinc-800 shadow-[0_32px_70px_-20px_rgba(24,24,27,0.38)] overflow-hidden"
            >
              {/* Window Chrome */}
              <div className="px-4 py-3 border-b border-zinc-800/90 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                </div>
                <span className="font-mono text-[11px] text-zinc-400">
                  orbitflow · soroban vault {contractShort}
                </span>
              </div>

              {/* Live 3-Jar Balance + x402 Protocol Stream */}
              <div className="p-5 space-y-5">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Live Treasury Vault
                    </div>
                    <div className="mt-1 font-mono text-3xl font-semibold text-white tabular-nums">
                      {totalBalance.toFixed(2)}{" "}
                      <span className="text-sm font-normal text-zinc-400">XLM</span>
                    </div>
                  </div>
                  <div className="inline-flex items-center p-0.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px]">
                    <button
                      type="button"
                      onClick={() => onSelectPreset("Agency")}
                      className={`px-2.5 py-1 rounded-md font-medium transition ${
                        selectedPreset === "Agency"
                          ? "bg-[#FDDA24] text-[#0F0F0F]"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Agencies &amp; Freelancers
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPreset("AiApp")}
                      className={`px-2.5 py-1 rounded-md font-medium transition ${
                        selectedPreset === "AiApp"
                          ? "bg-[#FDDA24] text-[#0F0F0F]"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      AI App
                    </button>
                  </div>
                </div>

                {/* Animated 3-Jar Split Bar */}
                <div>
                  <div className="flex h-2 w-full rounded-full overflow-hidden bg-zinc-800 gap-0.5">
                    <motion.div
                      layout
                      style={{ width: `${splitOp}%` }}
                      className="bg-white rounded-l-full"
                    />
                    <motion.div
                      layout
                      style={{ width: `${splitYield}%` }}
                      className="bg-[#FDDA24]"
                    />
                    <motion.div
                      layout
                      style={{ width: `${splitTax}%` }}
                      className="bg-zinc-500 rounded-r-full"
                    />
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
                    <div>
                      <span className="text-zinc-400">Operating ({splitOp}%)</span>
                      <div className="text-white font-medium">
                        {operatingBal.toFixed(1)} XLM
                      </div>
                    </div>
                    <div>
                      <span className="text-[#FDDA24]">Yield ({splitYield}%)</span>
                      <div className="text-white font-medium">
                        {yieldBal.toFixed(1)} XLM
                      </div>
                    </div>
                    <div>
                      <span className="text-zinc-400">Tax ({splitTax}%)</span>
                      <div className="text-white font-medium">
                        {taxBal.toFixed(1)} XLM
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live x402 + Soroban Terminal Lines */}
                <div className="pt-4 border-t border-zinc-800/90 font-mono text-[12px] space-y-1.5">
                  <div className="text-zinc-300">
                    <span className="text-zinc-500">$</span> GET /api/x402/inference?customer_id=1001
                  </div>
                  <div className="text-amber-300/90">
                    ← 402 Payment Required · 25 XLM · stellar:testnet
                  </div>
                  <div className="text-[#FDDA24]">
                    → PAYMENT-SIGNATURE · Soroban RPC verified ✓
                  </div>
                  <div className="text-zinc-400">
                    → agent_spend policy ✓ {dailySpent.toFixed(0)} of{" "}
                    {dailyLimit.toFixed(0)} XLM daily cap
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Floating Live Event Pill tucked at bottom-right */}
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5,
              }}
              className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 right-4 px-3.5 py-2 rounded-xl bg-white dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_18px_36px_-12px_rgba(24,24,27,0.2)]"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  currentEvent.blocked ? "bg-rose-500" : "bg-[#FDDA24]"
                }`}
              />
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentEvent.title}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="font-mono text-[11px] text-[#18181B] dark:text-zinc-200"
                >
                  {currentEvent.title} · {currentEvent.detail}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 1 — Ramp Centerpiece: Floating Agent & Vault Policy Card + 4 Annotated Callouts */}
      <section className="max-w-[1140px] mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-[40px] font-medium tracking-[-0.035em] text-[#18181B] dark:text-white">
            One vault for clients, jars, and agents
          </h2>
          <p className="mt-3.5 text-[15.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Every agency invoice or x402 call lands in its own muxed address,
            auto-splits into three jars, and enforces strict on-chain limits for
            autonomous agents.
          </p>
        </div>

        <div className="mt-16 grid lg:grid-cols-[1fr_400px_1fr] items-center gap-8 lg:gap-0">
          <div className="hidden lg:flex flex-col justify-between h-[340px] pr-6 text-right">
            <div className="flex items-start justify-end gap-4">
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  Muxed Deposits
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Unique Protocol 30 deposit addresses per client or customer
                  with zero memo mistakes.
                </p>
              </div>
              <div className="mt-2 flex items-center">
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
                <div className="w-2 h-2 rounded-full border border-[#0F0F0F] dark:border-[#FDDA24] bg-[#F6F5F0] dark:bg-[#0D0D0D]" />
              </div>
            </div>

            <div className="flex items-start justify-end gap-4">
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  x402 Billing
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Official HTTP 402 challenges verified directly on Stellar
                  Testnet Soroban RPC.
                </p>
              </div>
              <div className="mt-2 flex items-center">
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
                <div className="w-2 h-2 rounded-full border border-[#0F0F0F] dark:border-[#FDDA24] bg-[#F6F5F0] dark:bg-[#0D0D0D]" />
              </div>
            </div>
          </div>

          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 shadow-[0_32px_70px_-24px_rgba(24,24,27,0.16)]"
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
                <span className="text-[17px] font-medium tracking-[-0.02em]">
                  Treasury Guardrails
                </span>
              </div>
              <span className="font-mono text-[11px] text-zinc-400">
                {contractShort}
              </span>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-zinc-500">Agent Daily Budget</span>
                <span className="font-mono font-medium tabular-nums">
                  {dailySpent.toFixed(0)} of {dailyLimit.toFixed(0)} XLM
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${budgetPct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#0F0F0F] dark:bg-[#FDDA24]"
                />
              </div>
            </div>

            <div className="mt-5 space-y-2.5 text-[13px] text-zinc-700 dark:text-zinc-300">
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-full bg-[#F6F5F0] dark:bg-zinc-800 text-[#0F0F0F] dark:text-[#FDDA24] flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <span>Allowlisted vendors enforced on-chain</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-full bg-[#F6F5F0] dark:bg-zinc-800 text-[#0F0F0F] dark:text-[#FDDA24] flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <span>Blocked above {perTxLimit.toFixed(0)} XLM per tx</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-full bg-[#F6F5F0] dark:bg-zinc-800 text-[#0F0F0F] dark:text-[#FDDA24] flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <span>1-click Emergency Vault Freeze</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[12px]">
              <span className="inline-flex items-center gap-2 text-zinc-500">
                <Landmark className="w-4 h-4" />
                3-Jar Auto-Split
              </span>
              <span className="font-mono text-[#0F0F0F] dark:text-[#FDDA24]">
                {splitOp} / {splitYield} / {splitTax}%
              </span>
            </div>
          </motion.div>

          <div className="hidden lg:flex flex-col justify-between h-[340px] pl-6 text-left">
            <div className="flex items-start gap-4">
              <div className="mt-2 flex items-center">
                <div className="w-2 h-2 rounded-full border border-[#0F0F0F] dark:border-[#FDDA24] bg-[#F6F5F0] dark:bg-[#0D0D0D]" />
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  3-Jar Auto-Split
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Operating Cash, Yield Reserve, and Tax Vault updated
                  atomically in one Soroban call.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="mt-2 flex items-center">
                <div className="w-2 h-2 rounded-full border border-[#0F0F0F] dark:border-[#FDDA24] bg-[#F6F5F0] dark:bg-[#0D0D0D]" />
                <div className="w-10 h-px bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  Audit Ledger
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Every deposit, split, and blocked spend links straight to
                  Stellar Testnet Explorer.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — FLOATING MEDALLIONS + TILTED VAULT CARD */}
      <section className="max-w-[1140px] mx-auto px-6 py-20 border-t border-zinc-200/75 dark:border-zinc-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative h-[320px] flex items-center justify-center select-none">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-2 left-[10%] sm:left-[16%] w-24 h-24 rounded-full bg-white dark:bg-[#17171A] border border-zinc-200 dark:border-zinc-800 shadow-[0_20px_40px_-14px_rgba(24,24,27,0.14)] flex flex-col items-center justify-center gap-1"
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
              <span className="font-mono text-[10px] font-bold">x402</span>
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
              <div className="w-10 h-10 rounded-full bg-[#0F0F0F] dark:bg-[#FDDA24] text-[#FDDA24] dark:text-[#0F0F0F] flex items-center justify-center font-mono text-[10px] font-bold">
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
              className="absolute bottom-0 right-[12%] sm:right-[16%] w-20 h-20 rounded-full bg-white dark:bg-[#17171A] border border-[#E5E0D5] dark:border-zinc-800 shadow-[0_20px_40px_-14px_rgba(24,24,27,0.14)] flex items-center justify-center text-[#0F0F0F] dark:text-[#FDDA24]"
            >
              <SorobanLogo className="w-8 h-8" />
            </motion.div>

            <motion.div
              animate={{ y: [0, -6, 0], rotate: [1.5, 0.4, 1.5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-60 h-36 rounded-2xl bg-[#0F0F0F] text-white border border-zinc-800 shadow-[0_28px_60px_-16px_rgba(15,15,15,0.35)] p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <OrbitFlowLogo
                  className="w-3.5 h-3.5 text-[#FDDA24]"
                  wordmarkClass="text-[13px] font-semibold tracking-tight text-white"
                />
                <StellarLogo className="w-4 h-4 text-[#FDDA24]" />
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
                <span className="text-[12px] text-[#FDDA24]">
                  •••• {data?.contract_id ? data.contract_id.slice(-4) : "JCS6"}
                </span>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
              Native Stellar Infrastructure
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.035em] leading-[1.1] text-[#18181B] dark:text-white">
              Multi-wallet, muxed deposits, and verifiable audit trails.
            </h3>
            <p className="text-[15px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              Connect via Stellar Wallets Kit (Freighter / Varial, LOBSTR, xBull,
              Albedo, Ledger, Hana, Rabet), issue unlimited muxed client
              addresses, and inspect every transaction on Stellar Expert.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <button
                type="button"
                onClick={() => onEnterDashboard("agent")}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#18181B] dark:text-white hover:opacity-70 transition"
              >
                Open Agent Controls
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onEnterDashboard("ledger")}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#0F0F0F] dark:text-[#FDDA24] hover:opacity-70 transition"
              >
                View Audit Ledger
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — HOW IT WORKS (4-STEP GUIDE FOR NEW USERS) */}
      <section
        id="how-it-works"
        className="max-w-[1140px] mx-auto px-6 py-20 border-t border-[#E5E0D5] dark:border-zinc-800/80"
      >
        <div className="max-w-2xl mb-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            How It Works
          </div>
          <h2 className="mt-2 text-3xl sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.08] text-[#0F0F0F] dark:text-white">
            From wallet connect to automated Stellar treasury in 4 steps.
          </h2>
          <p className="mt-3 text-[15px] text-zinc-500 dark:text-zinc-400">
            Built for freelancers, global agencies, SaaS teams, and AI apps —
            every step executes live on Stellar Soroban Protocol 30.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: "01",
              title: "Connect Stellar Wallet",
              body: "Sign in with Albedo, xBull, Varial (Freighter), LOBSTR, Hana, or Rabet — no email or password needed. Pick Agencies & Freelancers (60/25/15) or AI App (70/20/10).",
              action: "Open Treasury",
              tab: "overview" as const,
            },
            {
              step: "02",
              title: "Issue W… Client Addresses",
              body: "Register each client or API customer on-chain to generate a unique Protocol 30 CAP-84 W… muxed contract deposit address with zero memo errors.",
              action: "Register Client",
              tab: "receive" as const,
            },
            {
              step: "03",
              title: "Settle x402 & Auto-Split",
              body: "Clients or AI callers pay via Stellar x402 (HTTP 402 -> wallet signature -> Soroban RPC verification). Every deposit splits atomically into Operating, Yield, and Tax jars.",
              action: "Try x402 Billing",
              tab: "receive" as const,
            },
            {
              step: "04",
              title: "Control AI Agents On-Chain",
              body: "Set hard per-transaction caps, daily budgets, and approved vendor allowlists enforced by Soroban — plus a 1-click Freeze switch and full Stellar Expert audit ledger.",
              action: "Agent Controls",
              tab: "agent" as const,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#E5E0D5] dark:border-zinc-800 bg-white dark:bg-[#141414] p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#F6F5F0] dark:bg-zinc-900 border border-[#E5E0D5] dark:border-zinc-800 font-mono text-[11px] font-semibold text-[#0F0F0F] dark:text-[#FDDA24]">
                  {item.step}
                </div>
                <h3 className="mt-4 text-[16px] font-semibold tracking-tight text-[#0F0F0F] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {item.body}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterDashboard(item.tab)}
                className="inline-flex items-center gap-1.5 text-[12px] font-mono font-medium text-[#0F0F0F] dark:text-[#FDDA24] hover:opacity-70 transition"
              >
                {item.action}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* CLEAN FOOTER */}
      <footer className="border-t border-[#E5E0D5] dark:border-zinc-800/80 py-10 px-6">
        <div className="max-w-[1140px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center gap-2">
            <OrbitFlowLogo
              className="w-4 h-4 text-[#0F0F0F] dark:text-[#FDDA24]"
              wordmarkClass="text-[14px] font-semibold tracking-tight text-[#18181B] dark:text-white"
            />
            <span>· © 2026 OrbitFlow</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px]">
            <a
              href="/docs"
              className="hover:text-[#0F0F0F] dark:hover:text-[#FDDA24] transition"
            >
              Docs
            </a>
            <a
              href="https://github.com/Munira001/orbitflow"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#0F0F0F] dark:hover:text-[#FDDA24] transition"
            >
              GitHub
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="/terms"
              className="hover:text-[#0F0F0F] dark:hover:text-[#FDDA24] transition"
            >
              Terms
            </a>
            <a
              href="/privacy"
              className="hover:text-[#0F0F0F] dark:hover:text-[#FDDA24] transition"
            >
              Privacy
            </a>
            <a
              href={
                data?.contract_explorer_url ||
                "https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6"
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#0F0F0F] dark:hover:text-[#FDDA24] transition"
            >
              Contract {contractShort}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
