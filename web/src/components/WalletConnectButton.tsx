"use client";

import { useState } from "react";
import { Check, ChevronDown, ExternalLink, Wallet } from "lucide-react";
import { FreighterLogo, StellarLogo } from "./BrandLogos";

interface WalletConnectButtonProps {
  connectedAddress: string | null;
  walletMode: "sandbox" | "freighter";
  onConnectFreighter: (address: string) => void;
  onUseSandbox: () => void;
}

export function WalletConnectButton({
  connectedAddress,
  walletMode,
  onConnectFreighter,
  onUseSandbox,
}: WalletConnectButtonProps) {
  const [open, setOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFreighterConnect = async () => {
    setConnecting(true);
    setErrorMsg(null);
    try {
      const freighter = await import("@stellar/freighter-api");
      const conn = await freighter.isConnected();
      if (!conn.isConnected) {
        setErrorMsg("Freighter / Varial extension not detected. Using Testnet Sandbox is ready now.");
        return;
      }
      const access = await freighter.requestAccess();
      if (access.error) {
        setErrorMsg(access.error);
        return;
      }
      if (access.address) {
        onConnectFreighter(access.address);
        setOpen(false);
      }
    } catch {
      setErrorMsg("Freighter / Varial extension not detected in this browser.");
    } finally {
      setConnecting(false);
    }
  };

  const label =
    walletMode === "freighter" && connectedAddress
      ? `${connectedAddress.slice(0, 4)}…${connectedAddress.slice(-4)}`
      : "Testnet Sandbox";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            walletMode === "freighter" ? "bg-emerald-500" : "bg-amber-500"
          }`}
        />
        <Wallet className="w-3.5 h-3.5 text-zinc-500" />
        <span className="font-mono">{label}</span>
        <ChevronDown className="w-3 h-3 text-zinc-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] shadow-lg p-3 z-50 space-y-2.5">
          <div className="px-1 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
            Stellar Testnet Signer
          </div>

          <button
            onClick={handleFreighterConnect}
            disabled={connecting}
            className="w-full flex items-center justify-between p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                <FreighterLogo className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">Freighter / Varial</div>
                <div className="text-[11px] text-zinc-500">
                  {connecting ? "Requesting access…" : "Connect browser Stellar wallet"}
                </div>
              </div>
            </div>
            {walletMode === "freighter" && <Check className="w-4 h-4 text-emerald-600" />}
          </button>

          <button
            onClick={() => {
              onUseSandbox();
              setErrorMsg(null);
              setOpen(false);
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                <StellarLogo className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">Testnet Sandbox Signer</div>
                <div className="text-[11px] text-zinc-500">
                  Pre-funded Friendbot keys · 0 setup
                </div>
              </div>
            </div>
            {walletMode === "sandbox" && <Check className="w-4 h-4 text-emerald-600" />}
          </button>

          {errorMsg && (
            <div className="p-2 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-[11px] text-amber-800 dark:text-amber-300 space-y-1">
              <p>{errorMsg}</p>
              <a
                href="https://www.freighter.app/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline font-medium"
              >
                Install Freighter / Varial <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
