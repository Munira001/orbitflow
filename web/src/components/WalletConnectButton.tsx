"use client";

import React, { useState } from "react";
import { Check, ChevronDown, Copy, ExternalLink, LogOut, X } from "lucide-react";
import { FreighterLogo, StellarLogo } from "./BrandLogos";

interface WalletConnectButtonProps {
  connectedAddress: string | null;
  onConnectWallet: (address: string) => void;
  onDisconnect: () => void;
  variant?: "lime" | "outline";
}

function shortAddr(addr: string) {
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

export function WalletConnectButton({
  connectedAddress,
  onConnectWallet,
  onDisconnect,
  variant = "lime",
}: WalletConnectButtonProps) {
  const [open, setOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleConnectFreighter() {
    setConnecting(true);
    setError(null);
    try {
      const freighter = await import("@stellar/freighter-api");
      const status = await freighter.isConnected();
      if (!status?.isConnected) {
        setError(
          "Freighter / Varial wallet extension not detected in this browser."
        );
        setConnecting(false);
        return;
      }
      const access = await freighter.requestAccess();
      if (access?.error) {
        setError(access.error);
      } else if (access?.address) {
        onConnectWallet(access.address);
        setOpen(false);
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Unable to connect Stellar wallet extension."
      );
    } finally {
      setConnecting(false);
    }
  }

  function handleCopy() {
    if (!connectedAddress) return;
    navigator.clipboard.writeText(connectedAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const baseButton =
    variant === "lime"
      ? "bg-[#E4F222] text-[#111111] hover:bg-[#D9E71E] border border-[#D4E218]"
      : "bg-white dark:bg-[#141414] text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen((v) => !v);
        }}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all active:scale-[0.98] ${baseButton}`}
      >
        {connectedAddress ? (
          <>
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span className="font-mono text-[12px]">
              {shortAddr(connectedAddress)}
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </>
        ) : (
          <>
            <FreighterLogo className="w-3.5 h-3.5" />
            <span>Connect Wallet</span>
          </>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.18)] z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <StellarLogo className="w-4 h-4 text-neutral-900 dark:text-white" />
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  Stellar Wallet
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {connectedAddress ? (
              <div className="p-4 space-y-3">
                <div className="p-3 rounded-lg bg-[#FAFAF8] dark:bg-[#181818] border border-neutral-200/80 dark:border-neutral-800">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                    Connected Address
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-neutral-900 dark:text-neutral-100 truncate">
                      {connectedAddress}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDisconnect();
                    setOpen(false);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Disconnect
                </button>
              </div>
            ) : (
              <div className="p-3 space-y-2">
                <button
                  type="button"
                  disabled={connecting}
                  onClick={handleConnectFreighter}
                  className="w-full flex items-center justify-between p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 bg-[#FAFAF8] dark:bg-[#171717] transition text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-900 dark:text-white">
                      <FreighterLogo className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                        {connecting ? "Connecting…" : "Freighter / Varial"}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        Stellar browser wallet
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#E4F222] text-[#111111] font-semibold">
                    Stellar
                  </span>
                </button>

                {error && (
                  <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-[11px] text-amber-900 dark:text-amber-300 space-y-1.5">
                    <p>{error}</p>
                    <a
                      href="https://www.freighter.app/"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium underline"
                    >
                      Install Freighter Extension
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
