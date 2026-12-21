"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  CreditCard,
  Landmark,
  Moon,
  Shield,
  Sun,
  Terminal,
  Cpu,
  Code2,
} from "lucide-react";
import type { TreasuryResponse } from "@/types/treasury";
import {
  AgentDotGlyph,
  ClaudeLogo,
  FreighterLogo,
  OpenAILogo,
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
    title: "Settle x402 inference call",
    detail: "Auto-split 70/20/10 · +20.00 XLM",
    time: "just now",
  },
  {
    title: "Pay Cloud GPU Vendor",
    detail: "Within per-tx cap · -12.00 XLM",
    time: "14s ago",
  },
  {
    title: "Block unapproved payee",
    detail: "Rejected by Soroban · PayeeNotAllowed (#7)",
    time: "38s ago",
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
  const dailySpent = state?.agent_policy.spent_today_xlm ?? 12;
  const dailyLimit = state?.agent_policy.daily_limit_xlm ?? 150;
  const perTxLimit = state?.agent_policy.per_tx_limit_xlm ?? 50;
  const budgetPct = Math.min(100, Math.max(8, (dailySpent / Math.max(1, dailyLimit)) * 100));
  const contractShort = data?.contract_id
    ? `••${data.contract_id.slice(-4)}`
    : "••JCS6";

  const currentAudit = AUDIT_FEED[auditIdx];

  return (
    <div className="min-h-screen bg-[#FAFAF8] dark:bg-[#0A0A0A] text-[#111111] dark:text-[#F5F5F3] transition-colors overflow-x-hidden">
      {/* Exact Ramp Agents Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 dark:border-neutral-800/80 bg-[#FAFAF8]/90 dark:bg-[#0A0A0A]/90 backdrop-blur-md">
        <div className="max-w-[1180px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-[#111111] dark:text-white"
          >
            <OrbitFlowLogo className="w-5 h-5" />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-[13px] text-neutral-600 dark:text-neutral-400">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex items-center gap-1.5 text-neutral-900 dark:text-white font-medium"
            >
              <kbd className="font-mono text-[11px] text-neutral-400">[H]</kbd>
              Home
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("overview")}
              className="inline-flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-white transition"
            >
              <kbd className="font-mono text-[11px] text-neutral-400">[T]</kbd>
              Treasury
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("agent")}
              className="inline-flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-white transition"
            >
              <kbd className="font-mono text-[11px] text-neutral-400">[A]</kbd>
              Agents
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("receive")}
              className="inline-flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-white transition"
            >
              <kbd className="font-mono text-[11px] text-neutral-400">[X]</kbd>
              x402
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <WalletConnectButton
              connectedAddress={connectedAddress}
              onConnectWallet={onConnectWallet}
              onDisconnect={onDisconnectWallet}
              variant="lime"
            />
            <button
              type="button"
              onClick={onToggleDark}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/50 dark:hover:bg-neutral-800/60 transition"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* HERO — Exact Ramp Agents Centered Editorial Hero on Crisp Architectural Grid */}
      <section className="relative border-b border-neutral-200/80 dark:border-neutral-800/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: dark
              ? "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(0,0,0,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.035) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />

        <div className="relative max-w-[920px] mx-auto px-6 pt-24 pb-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full border border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-[#121212]/90 shadow-xs mb-8"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-800 dark:text-neutral-200">
              <StellarLogo className="w-3.5 h-3.5" />
              Stellar Protocol 30
            </span>
            <span className="text-neutral-300 dark:text-neutral-700">·</span>
            <X402Logo className="h-3.5 text-neutral-800 dark:text-neutral-200" />
            <span className="text-neutral-300 dark:text-neutral-700">·</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-500">
              <SorobanLogo className="w-3.5 h-3.5" />
              Soroban
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="text-5xl sm:text-[64px] font-medium tracking-[-0.04em] leading-[1.03] text-[#111111] dark:text-white"
          >
            Treasury for companies
            <br />
            that run on agents
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="mt-6 text-[17px] leading-relaxed text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto"
          >
            Muxed deposits, 3-jar auto-splits, x402 agent billing, and on-chain
            spending guardrails. Built for AI agents to use and founders to
            control on Stellar.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => onEnterDashboard("overview")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E4F222] hover:bg-[#D9E71E] border border-[#D4E218] text-[#111111] text-[14px] font-medium transition active:scale-[0.98]"
            >
              Open Treasury
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard("receive")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-[#141414] border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 text-[#111111] dark:text-white text-[14px] font-medium transition"
            >
              Launch x402 Billing
            </button>
          </motion.div>

          {/* Compact Preset Toggle */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="mt-8 inline-flex items-center p-1 rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-white/80 dark:bg-[#121212]/80 text-xs"
          >
            <button
              type="button"
              onClick={() => onSelectPreset("AiApp")}
              className={`px-3 py-1 rounded-md font-medium transition ${
                selectedPreset === "AiApp"
                  ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]"
                  : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
              }`}
            >
              AI App Treasury (70 / 20 / 10)
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset("Agency")}
              className={`px-3 py-1 rounded-md font-medium transition ${
                selectedPreset === "Agency"
                  ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]"
                  : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
              }`}
            >
              Agency Treasury (60 / 25 / 15)
            </button>
          </motion.div>

          {/* Elevated Original Agent & Protocol Logo Dock */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <div className="flex items-center -space-x-2">
              {[
                { name: "Claude", src: "/logos/claude.svg" },
                { name: "Cursor", src: "/logos/cursor.svg" },
                { name: "Gemini", src: "/logos/googlegemini.svg" },
                { name: "Perplexity", src: "/logos/perplexity.svg" },
                { name: "Stellar", src: "/logos/stellar.svg" },
                { name: "x402", src: "/logos/x402.png" },
              ].map((logo, idx) => (
                <motion.div
                  key={logo.name}
                  whileHover={{ y: -5, scale: 1.08, zIndex: 20 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  title={logo.name}
                  style={{ zIndex: 10 - idx }}
                  className="relative w-11 h-11 rounded-xl bg-white dark:bg-[#171717] border border-neutral-200/90 dark:border-neutral-800 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.14)] flex items-center justify-center p-2 cursor-default"
                >
                  <img
                    src={logo.src}
                    alt={logo.name}
                    className={`w-6 h-6 object-contain ${
                      logo.name === "Cursor" || logo.name === "x402"
                        ? "dark:invert"
                        : ""
                    }`}
                  />
                </motion.div>
              ))}
            </div>
            <span className="text-[13px] text-neutral-500 dark:text-neutral-400">
              Works with the agents &amp; Stellar rails you already run
            </span>
          </motion.div>
        </div>
      </section>

      {/* SECTION 1 — Exact Ramp Agents "We've all got new coworkers" Floating Agent Card + 4 Callouts */}
      <section className="max-w-[1140px] mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-[42px] font-medium tracking-[-0.03em] text-[#111111] dark:text-white">
            We&apos;ve all got new coworkers
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            Agents are becoming part of how companies get work done. OrbitFlow
            gives each one a Soroban identity, an owner, a live Stellar budget,
            and approved x402 ways to pay, with every action recorded on-chain.
          </p>
        </div>

        {/* Centerpiece Floating Card + Left/Right Callout Pointers */}
        <div className="mt-16 grid lg:grid-cols-[1fr_400px_1fr] items-center gap-8 lg:gap-0">
          {/* Left Callouts */}
          <div className="hidden lg:flex flex-col justify-between h-[360px] pr-6 text-right">
            <div className="flex items-start justify-end gap-4">
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                  Identity
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  A durable Stellar address and owner for every AI agent that
                  spends.
                </p>
              </div>
              <div className="mt-2 flex items-center">
                <div className="w-12 h-px bg-neutral-300 dark:bg-neutral-700" />
                <div className="w-2 h-2 rounded-full border border-neutral-400 dark:border-neutral-500 bg-[#FAFAF8] dark:bg-[#0A0A0A]" />
              </div>
            </div>

            <div className="flex items-start justify-end gap-4">
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                  Capabilities
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  Only approved Stellar payment rails, x402 endpoints, and
                  muxed vault sources.
                </p>
              </div>
              <div className="mt-2 flex items-center">
                <div className="w-12 h-px bg-neutral-300 dark:bg-neutral-700" />
                <div className="w-2 h-2 rounded-full border border-neutral-400 dark:border-neutral-500 bg-[#FAFAF8] dark:bg-[#0A0A0A]" />
              </div>
            </div>
          </div>

          {/* Center Floating Agent Card */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#121212] p-6 shadow-[0_32px_70px_-24px_rgba(0,0,0,0.16)] dark:shadow-[0_32px_70px_-24px_rgba(0,0,0,0.75)]"
          >
            {/* Card Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                  className="text-[#111111] dark:text-white"
                >
                  <AgentDotGlyph className="w-6 h-6" />
                </motion.div>
                <span className="text-[18px] font-medium tracking-[-0.02em] text-[#111111] dark:text-white">
                  Treasury Agent
                </span>
              </div>
              <div className="text-right">
                <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-neutral-400">
                  Manager
                </div>
                <div className="text-[12px] font-medium text-neutral-700 dark:text-neutral-300">
                  OrbitFlow Admin
                </div>
              </div>
            </div>

            {/* Live Budget Bar */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-neutral-500">Budget</span>
                <span className="font-mono font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
                  {dailySpent.toFixed(0)} of {dailyLimit.toFixed(0)} XLM today
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-neutral-200/80 dark:bg-neutral-800 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${budgetPct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#111111] dark:bg-[#E4F222]"
                />
              </div>
            </div>

            {/* Policy Checkmarks */}
            <div className="mt-5 space-y-2.5 text-[13px] text-neutral-700 dark:text-neutral-300">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>Allowlisted vendors only</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>On-chain Soroban receipts</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>Blocked above {perTxLimit.toFixed(0)} XLM per tx</span>
              </div>
            </div>

            {/* Payment Methods & Funding */}
            <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800/80">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-400 mb-3">
                Payment methods &amp; funding
              </div>
              <div className="space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2.5 text-neutral-800 dark:text-neutral-200">
                    <StellarLogo className="w-4 h-4 text-neutral-500" />
                    Stellar XLM
                  </span>
                  <span className="font-mono text-[12px] text-neutral-400">
                    ••7IHP
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2.5 text-neutral-800 dark:text-neutral-200">
                    <img
                      src="/logos/x402.png"
                      alt="x402"
                      className="w-4 h-4 object-contain opacity-70 dark:invert"
                    />
                    x402 Rail
                  </span>
                  <span className="font-mono text-[12px] text-neutral-400">
                    HTTP 402
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2.5 text-neutral-800 dark:text-neutral-200">
                    <Landmark className="w-4 h-4 text-neutral-500" />
                    Soroban Vault
                  </span>
                  <span className="font-mono text-[12px] text-neutral-400">
                    {contractShort}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Cycling Audit Trail */}
            <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800/80">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-400 mb-2.5">
                Audit trail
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
                      <AgentDotGlyph className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {currentAudit.title}
                        </div>
                        <div className="text-[11px] font-mono text-neutral-400 truncate">
                          {currentAudit.detail}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] text-neutral-400 shrink-0">
                      {currentAudit.time}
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
                <div className="w-2 h-2 rounded-full border border-neutral-400 dark:border-neutral-500 bg-[#FAFAF8] dark:bg-[#0A0A0A]" />
                <div className="w-12 h-px bg-neutral-300 dark:bg-neutral-700" />
              </div>
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                  Policy
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  A per-tx cap, daily limit, and payee allowlist enforced on-chain
                  before money moves.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="mt-2 flex items-center">
                <div className="w-2 h-2 rounded-full border border-neutral-400 dark:border-neutral-500 bg-[#FAFAF8] dark:bg-[#0A0A0A]" />
                <div className="w-12 h-px bg-neutral-300 dark:bg-neutral-700" />
              </div>
              <div className="max-w-[230px]">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                  Audit trail
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  Every x402 payment, 3-jar split, and blocked attempt recorded on
                  Stellar Explorer.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — 01 · IDENTITY (Exact Ramp Agents 2-Column + Floating Attribution Table) */}
      <section className="max-w-[1140px] mx-auto px-6 py-20 border-t border-neutral-200/80 dark:border-neutral-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-400">
              01 · Identity
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.1] text-[#111111] dark:text-white">
              Let agents act with the right identity.
            </h3>
            <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              Give every AI agent its own Soroban signer and every customer its
              own Protocol 30 muxed deposit address. Every financial action stays
              attributed from x402 request through treasury reconciliation.
            </p>
            <button
              type="button"
              onClick={() => onEnterDashboard("agent")}
              className="inline-flex items-center gap-2 pt-2 text-[14px] font-medium text-[#111111] dark:text-white hover:opacity-70 transition"
            >
              Open Agent Controls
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
            <div className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#121212] shadow-[0_24px_56px_-20px_rgba(0,0,0,0.1)] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-100 dark:border-neutral-800 text-[11px] text-neutral-400 font-medium">
                    <th className="px-5 py-3.5 font-medium">Endpoint / Vendor</th>
                    <th className="px-5 py-3.5 font-medium">Signer</th>
                    <th className="px-5 py-3.5 font-medium text-right">Amount</th>
                    <th className="px-5 py-3.5 font-medium text-right">Rail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80 text-[13px]">
                  <tr>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-[#EFECE6] dark:bg-[#1C1C1A] flex items-center justify-center shrink-0">
                          <img
                            src="/logos/x402.png"
                            alt="x402"
                            className="w-4 h-4 object-contain dark:invert"
                          />
                        </span>
                        <div>
                          <div className="font-medium text-neutral-900 dark:text-neutral-100">
                            x402 Inference API
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            Customer #1001 · Auto-split
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-amber-100/80 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 flex items-center justify-center">
                          <ClaudeLogo className="w-3.5 h-3.5" />
                        </span>
                        <div>
                          <div className="font-medium text-neutral-900 dark:text-neutral-100">
                            Claude Agent
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            On behalf of OrbitFlow
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                      +20.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[12px] text-neutral-500">
                      x402
                    </td>
                  </tr>

                  <tr>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-[#EFECE6] dark:bg-[#1C1C1A] flex items-center justify-center shrink-0">
                          <StellarLogo className="w-4 h-4 text-neutral-900 dark:text-white" />
                        </span>
                        <div>
                          <div className="font-medium text-neutral-900 dark:text-neutral-100">
                            Cloud GPU Vendor
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            Allowlisted payee
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white flex items-center justify-center">
                          <AgentDotGlyph className="w-3.5 h-3.5" />
                        </span>
                        <div className="font-medium text-neutral-900 dark:text-neutral-100">
                          Treasury Agent
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
                      -12.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[12px] text-neutral-500">
                      Soroban
                    </td>
                  </tr>

                  <tr>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                          <Shield className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="font-medium text-neutral-900 dark:text-neutral-100">
                            Unapproved Payee
                          </div>
                          <div className="text-[11px] text-rose-600 dark:text-rose-400">
                            Blocked on-chain (#7)
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white flex items-center justify-center">
                          <AgentDotGlyph className="w-3.5 h-3.5" />
                        </span>
                        <div className="font-medium text-neutral-900 dark:text-neutral-100">
                          Treasury Agent
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-medium text-rose-600 dark:text-rose-400 line-through tabular-nums">
                      80.00 XLM
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-[12px] text-rose-600 dark:text-rose-400">
                      Blocked
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 3 — 02 · PAYMENTS (EXACT Ramp Agents Floating Medallions + Tilted Card!) */}
      <section className="max-w-[1140px] mx-auto px-6 py-24 border-t border-neutral-200/80 dark:border-neutral-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left: Floating Medallion Cluster */}
          <div className="lg:col-span-6 relative h-[340px] flex items-center justify-center select-none">
            {/* Top-Left Floating Medallion: Official Stellar Logo */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-2 left-[12%] sm:left-[18%] w-24 h-24 rounded-full bg-[#EFECE6] dark:bg-[#191917] border border-neutral-300/60 dark:border-neutral-700/60 shadow-[0_20px_40px_-14px_rgba(0,0,0,0.16)] flex flex-col items-center justify-center gap-1"
            >
              <StellarLogo className="w-8 h-8 text-[#111111] dark:text-white" />
              <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-500">
                Stellar
              </span>
            </motion.div>

            {/* Top-Right Floating Medallion: Official x402 Logo */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{
                duration: 5.4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.6,
              }}
              className="absolute top-0 right-[12%] sm:right-[16%] w-24 h-24 rounded-full bg-[#EFECE6] dark:bg-[#191917] border border-neutral-300/60 dark:border-neutral-700/60 shadow-[0_20px_40px_-14px_rgba(0,0,0,0.16)] flex flex-col items-center justify-center gap-1"
            >
              <img
                src="/logos/x402.png"
                alt="x402"
                className="w-8 h-8 object-contain dark:invert"
              />
              <span className="font-mono text-[10px] font-bold text-neutral-800 dark:text-neutral-200">
                x402
              </span>
            </motion.div>

            {/* Bottom-Left Floating Medallion: Freighter / Wallet */}
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{
                duration: 5.1,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.1,
              }}
              className="absolute bottom-2 left-[14%] sm:left-[20%] w-20 h-20 rounded-full bg-[#EFECE6] dark:bg-[#191917] border border-neutral-300/60 dark:border-neutral-700/60 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.15)] flex flex-col items-center justify-center gap-1"
            >
              <div className="w-10 h-10 rounded-full bg-[#111111] dark:bg-[#E4F222] text-white dark:text-[#111111] flex items-center justify-center font-mono text-[10px] font-bold">
                P30
              </div>
            </motion.div>

            {/* Bottom-Right Floating Medallion: Soroban Policy Shield */}
            <motion.div
              animate={{ y: [0, 11, 0] }}
              transition={{
                duration: 4.6,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.3,
              }}
              className="absolute bottom-0 right-[14%] sm:right-[18%] w-22 h-22 p-5 rounded-full bg-[#EFECE6] dark:bg-[#191917] border border-neutral-300/60 dark:border-neutral-700/60 shadow-[0_20px_40px_-14px_rgba(0,0,0,0.16)] flex items-center justify-center"
            >
              <SorobanLogo className="w-8 h-8 text-[#111111] dark:text-white" />
            </motion.div>

            {/* Center Floating Slightly-Tilted Tactile Treasury Card */}
            <motion.div
              animate={{ y: [0, -6, 0], rotate: [1.5, 0.5, 1.5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-56 h-36 rounded-xl bg-[#EAE6DF] dark:bg-[#1E1E1B] border border-neutral-300/80 dark:border-neutral-700/80 shadow-[0_28px_60px_-18px_rgba(0,0,0,0.22)] p-4 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <OrbitFlowLogo
                  className="w-3.5 h-3.5"
                  wordmarkClass="text-[12px] font-semibold tracking-tight"
                />
                <StellarLogo className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
              </div>
              <div className="flex items-end justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  Soroban Vault
                </span>
                <span className="font-mono text-[12px] text-neutral-800 dark:text-neutral-200">
                  •••• {data?.contract_id ? data.contract_id.slice(-4) : "JCS6"}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Copy */}
          <div className="lg:col-span-6 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-400">
              02 · Payments
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.1] text-[#111111] dark:text-white">
              Let agents move money, safely.
            </h3>
            <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              Accept per-call x402 payments on Stellar Testnet, auto-split every
              deposit into Operating Cash, Yield Reserve, and Tax Vault, and let
              agents pay approved vendors under hard Soroban limits.
            </p>
            <button
              type="button"
              onClick={() => onEnterDashboard("receive")}
              className="inline-flex items-center gap-2 pt-2 text-[14px] font-medium text-[#111111] dark:text-white hover:opacity-70 transition"
            >
              Explore x402 agent payments
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4 — 03 · MULTIPLE WAYS TO CONNECT (Exact Ramp Agents Icon Matrix) */}
      <section className="max-w-[1140px] mx-auto px-6 py-24 border-t border-neutral-200/80 dark:border-neutral-800/80">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-400">
              03 · Multiple ways to connect
            </div>
            <h3 className="text-3xl sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.1] text-[#111111] dark:text-white">
              Connect on your terms.
            </h3>
            <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              Plug OrbitFlow into AI agents, x402 HTTP endpoints, Freighter or
              Varial wallets, and Stellar CLI workflows with zero custody lock-in.
            </p>
            <button
              type="button"
              onClick={() => onEnterDashboard("overview")}
              className="inline-flex items-center gap-2 pt-2 text-[14px] font-medium text-[#111111] dark:text-white hover:opacity-70 transition"
            >
              Open Live Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-3 gap-5 max-w-md mx-auto">
              {[
                { label: "Claude", src: "/logos/claude.svg", invertDark: false },
                { label: "Cursor", src: "/logos/cursor.svg", invertDark: true },
                { label: "Gemini", src: "/logos/googlegemini.svg", invertDark: false },
                { label: "Perplexity", src: "/logos/perplexity.svg", invertDark: false },
                { label: "Stellar", src: "/logos/stellar.svg", invertDark: false },
                { label: "x402", src: "/logos/x402.png", invertDark: true },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y: -5 }}
                  className="flex flex-col items-center justify-center gap-2.5 py-5 rounded-2xl bg-white dark:bg-[#141414] border border-neutral-200/80 dark:border-neutral-800 shadow-[0_10px_28px_-12px_rgba(0,0,0,0.08)] hover:shadow-[0_18px_36px_-12px_rgba(0,0,0,0.14)] transition"
                >
                  <img
                    src={item.src}
                    alt={item.label}
                    className={`w-7 h-7 object-contain ${
                      item.invertDark ? "dark:invert" : ""
                    }`}
                  />
                  <span className="font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                    {item.label}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-200/70 dark:border-neutral-800/70 flex items-center justify-center gap-8 font-mono text-xs text-neutral-500">
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" /> API
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> x402
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" /> CLI
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA & FOOTER — Exact Ramp Agents Minimal Editorial Close */}
      <section className="border-t border-neutral-200/80 dark:border-neutral-800/80 py-20 text-center px-6">
        <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#111111] dark:text-white">
          Get started
        </h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onEnterDashboard("overview")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E4F222] hover:bg-[#D9E71E] border border-[#D4E218] text-[#111111] text-[14px] font-medium transition"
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-[#141414] border border-neutral-200 dark:border-neutral-800 text-[#111111] dark:text-white text-[14px] font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900 transition"
          >
            Verify on Stellar Expert ↗
          </a>
        </div>

        <footer className="max-w-[1140px] mx-auto mt-16 pt-8 border-t border-neutral-200/70 dark:border-neutral-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex items-center gap-2">
            <OrbitFlowLogo
              className="w-4 h-4"
              wordmarkClass="text-[14px] font-semibold tracking-tight text-neutral-900 dark:text-white"
            />
            <span>· Built on Stellar Soroban Protocol 30</span>
          </div>
          <div className="flex items-center gap-5 font-mono text-[11px]">
            <span>Contract: {contractShort}</span>
            <span>x402-stellar-v1</span>
          </div>
        </footer>
      </section>
    </div>
  );
}
