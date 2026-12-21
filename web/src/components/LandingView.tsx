"use client";

import { ArrowRight, ArrowUpRight, Moon, ShieldCheck, Sun } from "lucide-react";
import type { TreasuryResponse } from "@/types/treasury";

interface LandingViewProps {
  data: TreasuryResponse | null;
  dark: boolean;
  onToggleDark: () => void;
  selectedPreset: "AiApp" | "Agency";
  onSelectPreset: (p: "AiApp" | "Agency") => void;
  onEnterApp: () => void;
}

export function LandingView({
  data,
  dark,
  onToggleDark,
  selectedPreset,
  onSelectPreset,
  onEnterApp,
}: LandingViewProps) {
  const contractId =
    data?.contract_id || "CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6";
  const totalBalance = data?.state.balances_xlm.total ?? 88;
  const txCount = data?.state.tx_count ?? 2;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] dark:bg-[#0A0A0B] text-[#111113] dark:text-[#F4F4F5]">
      {/* Top Navigation — Ramp Agents editorial hairline bar */}
      <header className="w-full border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-[4px] bg-[#111113] dark:bg-[#F4F4F5] flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full border-[1.5px] border-[#FAFAF9] dark:border-[#0A0A0B]" />
            </div>
            <span className="font-semibold tracking-tight text-[15px]">OrbitFlow</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500" />
              STELLAR PROTOCOL 30 · TESTNET
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={`https://stellar.expert/explorer/testnet/contract/${contractId}`}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1 text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
            >
              {contractId.slice(0, 6)}...{contractId.slice(-6)}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onToggleDark}
              aria-label="Toggle color theme"
              className="p-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              On-chain Soroban treasury &amp; x402 billing rails
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-[54px] font-semibold tracking-[-0.03em] leading-[1.06] text-[#111113] dark:text-[#FAFAFA]">
              Programmable treasury and spending controls for autonomous software.
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
              Give every customer a unique Stellar deposit address, automatically split incoming
              x402 revenue into operating, yield, and tax jars, and enforce hard on-chain spending
              limits on every AI agent.
            </p>

            {/* Preset Selector — AI App Treasury vs Agency Treasury */}
            <div className="space-y-2.5 pt-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Select Operating Preset
              </div>
              <div className="inline-grid grid-cols-2 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113]">
                <button
                  onClick={() => onSelectPreset("AiApp")}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors ${
                    selectedPreset === "AiApp"
                      ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  AI App Treasury (70 / 20 / 10)
                </button>
                <button
                  onClick={() => onSelectPreset("Agency")}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors ${
                    selectedPreset === "Agency"
                      ? "bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B]"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  Agency Treasury (60 / 25 / 15)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onEnterApp}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-medium bg-[#111113] text-white dark:bg-[#F4F4F5] dark:text-[#0A0A0B] hover:opacity-90 transition-opacity"
              >
                Open Treasury
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={`https://lab.stellar.org/r/testnet/contract/${contractId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-md text-sm font-medium border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
              >
                Inspect Live Contract
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Live Institutional Spec Card — Ramp Agents style */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] divide-y divide-zinc-200 dark:divide-zinc-800">
              <div className="p-5 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Live On-Chain Vault Balance
                  </div>
                  <div className="mt-1 text-3xl font-semibold font-mono tabular-nums tracking-tight">
                    {totalBalance.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    <span className="text-base font-normal text-zinc-500">XLM</span>
                  </div>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300">
                  {data?.state.frozen ? "FROZEN" : "ACTIVE"}
                </span>
              </div>

              <div className="p-5 space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Enforced On-Chain Rules
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#FAFAF9] dark:bg-[#18181B] border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-zinc-500 dark:text-zinc-400">Operating</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-sm">
                      {selectedPreset === "Agency" ? "60%" : "70%"}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#FAFAF9] dark:bg-[#18181B] border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-zinc-500 dark:text-zinc-400">Yield</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-sm">
                      {selectedPreset === "Agency" ? "25%" : "20%"}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#FAFAF9] dark:bg-[#18181B] border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-zinc-500 dark:text-zinc-400">Tax Vault</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-sm">
                      {selectedPreset === "Agency" ? "15%" : "10%"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Contract ID</span>
                  <span className="font-mono text-zinc-800 dark:text-zinc-200">
                    {contractId.slice(0, 8)}...{contractId.slice(-8)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Agent Per-Tx Cap</span>
                  <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                    {data?.state.agent_policy.per_tx_limit_xlm ?? 50} XLM
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Agent Daily Cap</span>
                  <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                    {data?.state.agent_policy.daily_limit_xlm ?? 150} XLM
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Verified On-Chain Txs</span>
                  <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                    {txCount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 3-column architectural strip */}
        <div className="mt-20 pt-10 border-t border-zinc-200/80 dark:border-zinc-800/80 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">01 / RECEIVE</div>
            <h3 className="mt-2 text-sm font-semibold">Muxed Addresses &amp; x402 Billing</h3>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Every customer or API endpoint receives a deterministic Stellar muxed address backed
              by one Soroban contract — eliminating lost memo payments.
            </p>
          </div>
          <div>
            <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">02 / ALLOCATE</div>
            <h3 className="mt-2 text-sm font-semibold">Deterministic 3-Jar Splits</h3>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Incoming funds settle and partition atomically on-chain into Operating Cash, Yield
              Reserve, and Tax Vault jars in exact basis points.
            </p>
          </div>
          <div>
            <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">03 / GOVERN</div>
            <h3 className="mt-2 text-sm font-semibold">Unbypassable Agent Guardrails</h3>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Autonomous AI agents pay allowlisted x402 vendors within Soroban per-tx and daily
              caps — with an instant on-chain freeze kill switch.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
