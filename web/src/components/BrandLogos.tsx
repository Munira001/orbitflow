"use client";

import React from "react";

export function OrbitFlowLogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-label="OrbitFlow">
      <rect width="28" height="28" rx="6" className="fill-[#111113] dark:fill-[#F4F4F5]" />
      <circle
        cx="14"
        cy="14"
        r="7.2"
        className="stroke-[#FAFAF9] dark:stroke-[#0A0A0B]"
        strokeWidth="1.7"
      />
      <path
        d="M7 18.2L21 9.8"
        className="stroke-[#FAFAF9] dark:stroke-[#0A0A0B]"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="19.5" cy="10.7" r="2" className="fill-emerald-400 dark:fill-emerald-600" />
    </svg>
  );
}

/** Authentic Stellar ringed-planet brand mark */
export function StellarLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Stellar">
      <path
        d="M27.4 7.7L24 9.45C22.4 7.35 19.85 6 17 6C12.03 6 8 10.03 8 15C8 15.65 8.07 16.29 8.2 16.9L4.6 18.74C4.12 18.98 3.93 19.57 4.17 20.05C4.41 20.53 5 20.72 5.48 20.48L27.4 9.29C27.88 9.05 28.07 8.46 27.83 7.98C27.59 7.5 27 7.31 27.4 7.7Z"
        fill="currentColor"
      />
      <path
        d="M26.52 11.52L4.6 22.71C4.12 22.95 3.93 23.54 4.17 24.02C4.41 24.5 5 24.69 5.48 24.45L8.88 22.71C10.48 24.81 13.03 26.16 15.88 26.16C20.85 26.16 24.88 22.13 24.88 17.16C24.88 16.51 24.81 15.87 24.68 15.26L27.4 13.87C27.88 13.63 28.07 13.04 27.83 12.56C27.59 12.08 27 11.89 26.52 11.52ZM15.88 23.86C13.82 23.86 11.98 22.92 10.76 21.45L22.38 15.52C22.51 16.05 22.58 16.6 22.58 17.16C22.58 20.86 19.58 23.86 15.88 23.86Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Crisp x402 HTTP Payment Protocol badge mark */
export function X402Logo({ className = "h-5" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 font-mono font-semibold tracking-tight px-2 py-0.5 rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100/80 dark:bg-zinc-900 text-[11px] text-zinc-900 dark:text-zinc-100 ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
      x402
    </span>
  );
}

/** Soroban Protocol 30 geometric mark */
export function SorobanLogo({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Soroban">
      <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="currentColor" strokeWidth="1.6" />
      <line x1="3" y1="9.5" x2="21" y2="9.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8.5" cy="6.25" r="1.4" fill="currentColor" />
      <circle cx="15.5" cy="6.25" r="1.4" fill="currentColor" />
      <circle cx="8.5" cy="14" r="1.4" fill="currentColor" />
      <circle cx="15.5" cy="17" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Freighter / Varial wallet mark */
export function FreighterLogo({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Freighter / Varial">
      <rect x="2.5" y="5" width="19" height="14" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15.5 12H21.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="15.5" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}
