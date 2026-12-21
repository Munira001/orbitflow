"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Wallet } from "lucide-react";

interface WalletConnectButtonProps {
  connectedAddress: string | null;
  onConnectWallet: (address: string) => void;
  onDisconnect: () => void;
  variant?: "emerald" | "outline";
}

function shortAddr(addr: string) {
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

let kitInitialized = false;

export function WalletConnectButton({
  connectedAddress,
  onConnectWallet,
  onDisconnect,
  variant = "emerald",
}: WalletConnectButtonProps) {
  const [busy, setBusy] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function ensureKit() {
    const [{ StellarWalletsKit }, { defaultModules }, { Networks }] =
      await Promise.all([
        import("@creit.tech/stellar-wallets-kit/sdk"),
        import("@creit.tech/stellar-wallets-kit/modules/utils"),
        import("@creit.tech/stellar-wallets-kit/types"),
      ]);

    if (!kitInitialized) {
      StellarWalletsKit.init({
        modules: defaultModules(),
        network: Networks.TESTNET,
      });
      kitInitialized = true;
    }
    return StellarWalletsKit;
  }

  async function handleClick() {
    setBusy(true);
    try {
      const kit = await ensureKit();
      if (connectedAddress) {
        await kit.profileModal();
        try {
          const { address } = await kit.getAddress();
          if (!address && mountedRef.current) {
            onDisconnect();
          }
        } catch {
          if (mountedRef.current) onDisconnect();
        }
      } else {
        const res = await kit.authModal();
        if (res?.address && mountedRef.current) {
          onConnectWallet(res.address);
        }
      }
    } catch {
      // User closed modal or cancelled wallet selection
    } finally {
      if (mountedRef.current) setBusy(false);
    }
  }

  const styleClass =
    variant === "emerald"
      ? "bg-[#047857] hover:bg-[#065F46] text-white border border-[#047857] shadow-xs"
      : "bg-white dark:bg-[#141416] text-[#18181B] dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900";

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleClick}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all active:scale-[0.98] disabled:opacity-60 ${styleClass}`}
    >
      {connectedAddress ? (
        <>
          <span className="w-2 h-2 rounded-full bg-emerald-300" />
          <span className="font-mono text-[12px]">
            {shortAddr(connectedAddress)}
          </span>
          <ChevronDown className="w-3.5 h-3.5 opacity-80" />
        </>
      ) : (
        <>
          <Wallet className="w-3.5 h-3.5" />
          <span>{busy ? "Opening…" : "Connect Wallet"}</span>
        </>
      )}
    </button>
  );
}
