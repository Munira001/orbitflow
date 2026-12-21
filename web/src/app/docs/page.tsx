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
              by Soroban. Also includes a live multi-provider AI Treasury Agent (
              <strong>ASI:One</strong> built-in + BYOK <strong>Claude</strong>,{" "}
              <strong>OpenAI</strong>, and <strong>DeepSeek</strong>).
            </li>
          </ul>
        </section>

        <section className="space-y-4 rounded-2xl border border-[#E5E0D5] dark:border-zinc-800 bg-white dark:bg-[#141414] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">
              Mainnet USDC Path &amp; Product Roadmap
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#FDDA24]/25 text-[#0F0F0F] dark:text-[#FDDA24]">
              Token-Agnostic SAC Ready
            </span>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            The live hackathon deployment runs on{" "}
            <strong>Stellar Testnet</strong> using native Testnet XLM so judges
            and users can fund wallets in seconds via Friendbot. Because{" "}
            <code className="font-mono">orbitflow_treasury</code> uses
            Stellar&apos;s standard SAC <code className="font-mono">token::Client</code>,
            deploying to <strong>Stellar Mainnet</strong> with native Circle{" "}
            <strong>USDC</strong> requires zero contract rewrite:
          </p>
          <pre className="font-mono text-xs p-3.5 rounded-lg bg-[#F6F5F0] dark:bg-zinc-900 overflow-x-auto">
{`npm run deploy:mainnet   # Builds WASM & deploys to Mainnet with Circle USDC SAC`}
          </pre>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F6F5F0] dark:bg-zinc-900 space-y-1">
              <div className="font-mono uppercase text-[10px] text-zinc-500">
                Phase 1 · Live Today (Testnet)
              </div>
              <div className="font-semibold">
                Protocol 30 W… Deposits, 3-Jar Splits, x402 &amp; AI Agent
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">
                Deployed Soroban contract, wallet-signed x402 v2, and live
                multi-provider AI agent guardrails.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F5F0] dark:bg-zinc-900 space-y-1">
              <div className="font-mono uppercase text-[10px] text-zinc-500">
                Phase 2 · Mainnet Launch
              </div>
              <div className="font-semibold">
                Security Audit + Native USDC / PYUSD / EURC
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">
                Third-party Soroban audit, multisig admin, and Mainnet
                stablecoin deployment via <code className="font-mono">scripts/deploy-mainnet.sh</code>.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F5F0] dark:bg-zinc-900 space-y-1">
              <div className="font-mono uppercase text-[10px] text-zinc-500">
                Phase 3 · Agent Economy
              </div>
              <div className="font-semibold">
                OpenZeppelin x402 Facilitator &amp; x402-MCP
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">
                Gasless fee-sponsored x402 relay and native MCP tool bindings
                for autonomous enterprise agents.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F5F0] dark:bg-zinc-900 space-y-1">
              <div className="font-mono uppercase text-[10px] text-zinc-500">
                Phase 4 · Autonomous Yield
              </div>
              <div className="font-semibold">
                Automated Blend v2.1 &amp; DeFindex Sweeps
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">
                Opt-in automated yield sweeping from the segregated Yield
                Reserve jar into audited Stellar lending vaults.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
