import Link from "next/link";

const CONTRACT_ID =
  "CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6";

export default function DocsPage() {
  return (
    <main className="min-h-screen bg-[#F6F5F0] dark:bg-[#0D0D0D] text-[#0F0F0F] dark:text-[#F6F5F0] px-6 py-14">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-[#E5E0D5] dark:border-zinc-800 pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
              OrbitFlow Documentation
            </p>
            <h1 className="text-3xl font-semibold tracking-tight mt-1">
              Stellar Soroban Treasury &amp; x402 Docs
            </h1>
          </div>
          <Link
            href="/"
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0F0F0F] text-white dark:bg-[#FDDA24] dark:text-[#0F0F0F]"
          >
            Back to App
          </Link>
        </div>

        <section className="space-y-3 rounded-2xl border border-[#E5E0D5] dark:border-zinc-800 bg-white dark:bg-[#141414] p-6">
          <h2 className="text-lg font-semibold">Live Stellar Testnet Contract</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            OrbitFlow runs on Stellar Testnet Protocol 30 (&ldquo;Bell&rdquo;)
            using a Rust Soroban smart contract and{" "}
            <code className="font-mono">@stellar/stellar-sdk@17.5.0</code>.
          </p>
          <div className="font-mono text-xs p-3 rounded-lg bg-[#F6F5F0] dark:bg-zinc-900 break-all">
            {CONTRACT_ID}
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-mono pt-1">
            <a
              href={`https://stellar.expert/explorer/testnet/contract/${CONTRACT_ID}`}
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Stellar Expert Explorer
            </a>
            <a
              href={`https://lab.stellar.org/r/testnet/contract/${CONTRACT_ID}`}
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Stellar Lab Inspector
            </a>
            <a
              href="https://github.com/Munira001/orbitflow"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              GitHub Source Code
            </a>
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-[#E5E0D5] dark:border-zinc-800 bg-white dark:bg-[#141414] p-6">
          <h2 className="text-lg font-semibold">Core Architecture</h2>
          <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400 list-disc pl-5">
            <li>
              <strong>Protocol 30 CAP-84 Muxed Contract Addresses (W…):</strong>{" "}
              Every agency client, freelancer retainer, or SaaS customer gets a
              unique SEP-23 / CAP-84 <code className="font-mono">W…</code>{" "}
              address bound to the treasury contract ID and 64-bit customer ID.
            </li>
            <li>
              <strong>Atomic 3-Jar Auto-Splits:</strong> Incoming payments split
              immediately on-chain into Operating Cash, Yield Reserve, and Tax
              Vault (60/25/15 for Agencies &amp; Freelancers; 70/20/10 for AI
              Apps).
            </li>
            <li>
              <strong>RPC-Verified x402 v2 Billing:</strong>{" "}
              <code className="font-mono">GET /api/x402/inference</code> returns
              HTTP 402 with <code className="font-mono">PAYMENT-REQUIRED</code>{" "}
              headers and unlocks only after decoding the Soroban RPC envelope
              and confirming exact contract +{" "}
              <code className="font-mono">receive_payment</code> invocation.
            </li>
            <li>
              <strong>On-Chain AI Agent Guardrails:</strong> Per-transaction
              caps, daily limits, payee allowlists, and an emergency{" "}
              <code className="font-mono">set_frozen</code> kill switch enforced
              by Soroban.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
