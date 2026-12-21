"use client";

import React from "react";

export function OrbitFlowLogo({
  className = "w-5 h-5",
  showWordmark = true,
  wordmarkClass = "text-[17px] font-semibold tracking-[-0.03em]",
}: {
  className?: string;
  showWordmark?: boolean;
  wordmarkClass?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 select-none">
      {showWordmark && <span className={wordmarkClass}>orbitflow</span>}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="OrbitFlow"
      >
        <path
          d="M4 17.5C9.5 17.5 15.2 13.8 18.8 6.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M13.5 6.5H19V12"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="5.5" cy="17.5" r="2" fill="currentColor" />
      </svg>
    </span>
  );
}

/** Official Stellar Network brand logo SVG */
export function StellarLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Stellar"
    >
      <path d="M12.003 1.716c-1.37 0-2.7.27-3.948.78A10.18 10.18 0 0 0 2.66 7.901a10.136 10.136 0 0 0-.797 3.954c0 .258.01.516.027.775a1.942 1.942 0 0 1-1.055 1.88L0 14.934v1.902l2.463-1.26.072-.032v.005l.77-.39.758-.385.066-.039 14.807-7.56 1.666-.847 3.392-1.732V2.694L17.792 5.86 3.744 13.025l-.104.055-.017-.115a8.286 8.286 0 0 1-.071-1.105c0-2.255.88-4.377 2.474-5.977a8.462 8.462 0 0 1 2.71-1.82 8.513 8.513 0 0 1 3.2-.654h.067a8.41 8.41 0 0 1 4.09 1.055l1.628-.83.126-.066a10.11 10.11 0 0 0-5.845-1.853zM24 7.143 5.047 16.808l-1.666.847L0 19.382v1.902l3.282-1.671 2.91-1.485 14.058-7.153.105-.055.016.115c.05.369.072.743.072 1.11 0 2.255-.88 4.383-2.475 5.978a8.461 8.461 0 0 1-2.71 1.82 8.305 8.305 0 0 1-3.2.654h-.06c-1.441 0-2.86-.369-4.102-1.061l-.066.033-1.683.857c.594.418 1.232.776 1.903 1.062a10.11 10.11 0 0 0 3.947.797 10.09 10.09 0 0 0 7.17-2.975 10.136 10.136 0 0 0 2.969-7.18c0-.259-.005-.523-.027-.781a1.942 1.942 0 0 1 1.055-1.88L24 9.044z" />
    </svg>
  );
}

/** Official x402 Protocol logo mark */
export function X402Logo({ className = "h-5" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 select-none ${className}`}>
      <img
        src="/logos/x402.png"
        alt="x402"
        className="h-full w-auto object-contain dark:invert"
      />
      <span className="font-mono text-[11px] font-bold tracking-tight">x402</span>
    </span>
  );
}

/** Soroban Protocol 30 shield mark */
export function SorobanLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Soroban Protocol 30"
    >
      <path
        d="M12 2.5L20 6.5V12.5C20 17.2 16.5 20.6 12 22C7.5 20.6 4 17.2 4 12.5V6.5L12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9 12.2L11.1 14.3L15.4 9.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Freighter / Varial wallet mark */
export function FreighterLogo({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Freighter Wallet"
    >
      <rect
        x="3"
        y="5.5"
        width="18"
        height="13"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M15 10H21V14H15C13.9 14 13 13.1 13 12C13 10.9 13.9 10 15 10Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="15.5" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

/** Ramp-style animated dot-matrix agent glyph */
export function AgentDotGlyph({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="AI Agent"
    >
      <circle cx="12" cy="4" r="1.7" />
      <circle cx="17.6" cy="6.4" r="1.5" />
      <circle cx="20" cy="12" r="1.7" />
      <circle cx="17.6" cy="17.6" r="1.5" />
      <circle cx="12" cy="20" r="1.7" />
      <circle cx="6.4" cy="17.6" r="1.5" />
      <circle cx="4" cy="12" r="1.7" />
      <circle cx="6.4" cy="6.4" r="1.5" />
      <circle cx="12" cy="12" r="2.2" />
    </svg>
  );
}

/** Claude starburst icon for agent connectors */
export function ClaudeLogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={className}
      aria-label="Claude"
    >
      <line x1="12" y1="3" x2="12" y2="21" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
      <line x1="18.4" y1="5.6" x2="5.6" y2="18.4" />
      <line x1="8.5" y1="3.8" x2="15.5" y2="20.2" />
      <line x1="20.2" y1="8.5" x2="3.8" y2="15.5" />
    </svg>
  );
}

/** OpenAI geometric knot icon for agent connectors */
export function OpenAILogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      aria-label="OpenAI"
    >
      <circle cx="12" cy="7.5" r="4" />
      <circle cx="15.9" cy="9.8" r="4" />
      <circle cx="15.9" cy="14.2" r="4" />
      <circle cx="12" cy="16.5" r="4" />
      <circle cx="8.1" cy="14.2" r="4" />
      <circle cx="8.1" cy="9.8" r="4" />
    </svg>
  );
}
