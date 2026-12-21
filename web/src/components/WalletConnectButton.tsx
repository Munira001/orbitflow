"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  LogOut,
  Wallet,
  X,
} from "lucide-react";
import { StellarLogo } from "./BrandLogos";

interface WalletConnectButtonProps {
  connectedAddress: string | null;
  onConnectWallet: (address: string) => void;
  onDisconnect: () => void;
  variant?: "emerald" | "outline";
}

interface WalletEntry {
  id: string;
  name: string;
  type: string;
  url: string;
  icon?: string;
  isAvailable: boolean;
}

const FALLBACK_WALLETS: WalletEntry[] = [
  {
    id: "freighter",
    name: "Freighter / Varial",
    type: "Browser Extension",
    url: "https://www.freighter.app/",
    isAvailable: false,
  },
  {
    id: "xbull",
    name: "xBull Wallet",
    type: "Extension & Web",
    url: "https://xbull.app/",
    isAvailable: true,
  },
  {
    id: "albedo",
    name: "Albedo",
    type: "Web Signer (No Install)",
    url: "https://albedo.link/",
    isAvailable: true,
  },
  {
    id: "lobstr",
    name: "LOBSTR",
    type: "Browser & Mobile",
    url: "https://lobstr.co/",
    isAvailable: false,
  },
  {
    id: "ledger",
    name: "Ledger",
    type: "Hardware Wallet",
    url: "https://www.ledger.com/",
    isAvailable: false,
  },
  {
    id: "hana",
    name: "Hana Wallet",
    type: "Browser Extension",
    url: "https://hanawallet.io/",
    isAvailable: false,
  },
  {
    id: "rabet",
    name: "Rabet",
    type: "Browser Extension",
    url: "https://rabet.io/",
    isAvailable: false,
  },
];

function shortAddr(addr: string) {
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

let kitNetwork: "testnet" | "public" | null = null;

export async function signWalletTransaction(
  xdr: string,
  address: string,
  networkPassphrase?: string
): Promise<string> {
  const [{ StellarWalletsKit }, { defaultModules }, { Networks }] =
    await Promise.all([
      import("@creit.tech/stellar-wallets-kit/sdk"),
      import("@creit.tech/stellar-wallets-kit/modules/utils"),
      import("@creit.tech/stellar-wallets-kit/types"),
    ]);

  const target = networkPassphrase === Networks.PUBLIC ? "public" : "testnet";
  if (kitNetwork !== target) {
    StellarWalletsKit.init({
      modules: defaultModules(),
      network: target === "public" ? Networks.PUBLIC : Networks.TESTNET,
    });
    kitNetwork = target;
  }

  const res = await StellarWalletsKit.signTransaction(xdr, {
    address,
    networkPassphrase: networkPassphrase || Networks.TESTNET,
  });
  return res.signedTxXdr;
}

export function WalletConnectButton({
  connectedAddress,
  onConnectWallet,
  onDisconnect,
  variant = "emerald",
}: WalletConnectButtonProps) {
  const [open, setOpen] = useState(false);
  const [network, setNetwork] = useState<"testnet" | "public">("testnet");
  const [wallets, setWallets] = useState<WalletEntry[]>(FALLBACK_WALLETS);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function initKit(target: "testnet" | "public" = network) {
    const [{ StellarWalletsKit }, { defaultModules }, { Networks }] =
      await Promise.all([
        import("@creit.tech/stellar-wallets-kit/sdk"),
        import("@creit.tech/stellar-wallets-kit/modules/utils"),
        import("@creit.tech/stellar-wallets-kit/types"),
      ]);

    if (kitNetwork !== target) {
      StellarWalletsKit.init({
        modules: defaultModules(),
        network: target === "public" ? Networks.PUBLIC : Networks.TESTNET,
      });
      kitNetwork = target;
    }
    return StellarWalletsKit;
  }

  useEffect(() => {
    if (!open || connectedAddress) return;
    let active = true;
    initKit(network)
      .then((kit) => kit.refreshSupportedWallets())
      .then((supported) => {
        if (!active || !Array.isArray(supported) || supported.length === 0) return;
        const mapped: WalletEntry[] = supported
          .map((w) => ({
            id: w.id,
            name: w.name,
            type: w.isAvailable ? "Opens wallet popup" : "Extension not installed",
            url: w.url || "https://stellar.org/wallets",
            icon: w.icon,
            isAvailable: Boolean(w.isAvailable),
          }))
          .sort((a, b) => Number(b.isAvailable) - Number(a.isAvailable))
          .slice(0, 8);
        setWallets(mapped);
      })
      .catch(() => {
        // Keep clean fallback list if browser blocks extension probing
      });
    return () => {
      active = false;
    };
  }, [open, connectedAddress, network]);

  async function handleSelectWallet(wallet: WalletEntry) {
    setError(null);
    if (!wallet.isAvailable) {
      window.open(wallet.url, "_blank", "noopener,noreferrer");
      setError(
        `${wallet.name} isn't installed in this browser yet — opened its official install page. Once installed, clicking ${wallet.name} opens its unlock popup directly. Or click Albedo / xBull above to open a wallet popup now.`
      );
      return;
    }
    setConnectingId(wallet.id);
    try {
      const kit = await initKit(network);
      kit.setWallet(wallet.id);
      const { address } = await kit.getAddress();
      if (address) {
        onConnectWallet(address);
        setOpen(false);
      } else {
        setError(`No address returned from ${wallet.name}.`);
      }
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.message
          : `${wallet.name} popup was closed or blocked. Allow popups for this site and try again.`;
      setError(msg);
    } finally {
      setConnectingId(null);
    }
  }

  function handleCopy() {
    if (!connectedAddress) return;
    navigator.clipboard.writeText(connectedAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const styleClass =
    variant === "emerald"
      ? "bg-[#0F0F0F] hover:bg-[#262626] dark:bg-[#FDDA24] dark:hover:bg-[#f2cc12] text-white dark:text-[#0F0F0F] border border-[#0F0F0F] dark:border-[#FDDA24] shadow-xs"
      : "bg-white dark:bg-[#141416] text-[#0F0F0F] dark:text-zinc-100 border border-[#E5E0D5] dark:border-zinc-800 hover:bg-[#F6F5F0] dark:hover:bg-zinc-900";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all active:scale-[0.98] ${styleClass}`}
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
            <span>Connect Wallet</span>
          </>
        )}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-[0_32px_70px_-20px_rgba(0,0,0,0.35)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#F6F5F0] dark:bg-zinc-900 border border-[#E5E0D5] dark:border-zinc-800 flex items-center justify-center text-[#0F0F0F] dark:text-[#FDDA24]">
                  <StellarLogo className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#18181B] dark:text-white">
                    Connect Stellar Wallet
                  </div>
                  <div className="text-[11px] font-mono text-zinc-400">
                    Powered by Stellar Wallets Kit
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!connectedAddress && (
                  <div className="inline-flex items-center rounded-lg bg-[#F6F5F0] dark:bg-zinc-900 border border-[#E5E0D5] dark:border-zinc-800 p-0.5 text-[10px] font-mono">
                    <button
                      type="button"
                      onClick={() => setNetwork("public")}
                      className={`px-2 py-0.5 rounded-md transition ${
                        network === "public"
                          ? "bg-[#0F0F0F] text-white dark:bg-[#FDDA24] dark:text-[#0F0F0F] font-semibold"
                          : "text-zinc-500 hover:text-[#18181B] dark:hover:text-zinc-200"
                      }`}
                    >
                      Mainnet
                    </button>
                    <button
                      type="button"
                      onClick={() => setNetwork("testnet")}
                      className={`px-2 py-0.5 rounded-md transition ${
                        network === "testnet"
                          ? "bg-[#0F0F0F] text-white dark:bg-[#FDDA24] dark:text-[#0F0F0F] font-semibold"
                          : "text-zinc-500 hover:text-[#18181B] dark:hover:text-zinc-200"
                      }`}
                    >
                      Testnet
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-[#18181B] dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {connectedAddress ? (
              <div className="p-5 space-y-4">
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                    Connected Stellar Account
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#18181B] dark:text-zinc-100 truncate">
                      {connectedAddress}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-[#18181B] dark:hover:text-white"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-[#047857]" />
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
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Disconnect Wallet
                </button>
              </div>
            ) : (
              <div className="p-4 space-y-2 max-h-[65vh] overflow-y-auto">
                {wallets.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-[#E5E0D5] dark:border-zinc-800 hover:border-[#0F0F0F] dark:hover:border-[#FDDA24] bg-white dark:bg-[#161619] transition"
                  >
                    <button
                      type="button"
                      disabled={connectingId !== null}
                      onClick={() => handleSelectWallet(w)}
                      className="flex-1 flex items-center justify-between text-left gap-3 pr-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                          {w.icon ? (
                            <img
                              src={w.icon}
                              alt={w.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Wallet className="w-4 h-4 text-zinc-500" />
                          )}
                        </div>
                        <div>
                          <div className="text-[13px] font-semibold text-[#18181B] dark:text-white">
                            {connectingId === w.id ? `Connecting ${w.name}…` : w.name}
                          </div>
                          <div className="text-[11px] text-zinc-500">{w.type}</div>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full font-semibold ${
                          w.isAvailable
                            ? "bg-[#FDDA24] text-[#0F0F0F]"
                            : "bg-[#F6F5F0] dark:bg-zinc-800 text-zinc-500 border border-[#E5E0D5] dark:border-zinc-700"
                        }`}
                      >
                        {w.isAvailable ? "Open" : "Install"}
                      </span>
                    </button>
                    <a
                      href={w.url}
                      target="_blank"
                      rel="noreferrer"
                      title={`Get ${w.name}`}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-[#0F0F0F] dark:hover:text-[#FDDA24]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}

                {error && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-[11px] text-amber-900 dark:text-amber-300">
                    {error}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
