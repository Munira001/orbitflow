import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F6F5F0] dark:bg-[#0D0D0D] text-[#0F0F0F] dark:text-[#F6F5F0] px-6 py-14">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-[#E5E0D5] dark:border-zinc-800 pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
              Legal
            </p>
            <h1 className="text-3xl font-semibold tracking-tight mt-1">
              Terms of Use
            </h1>
          </div>
          <Link
            href="/"
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0F0F0F] text-white dark:bg-[#FDDA24] dark:text-[#0F0F0F]"
          >
            Back to App
          </Link>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#E5E0D5] dark:border-zinc-800 bg-white dark:bg-[#141414] p-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <p>
            <strong>1. Stellar Testnet Software:</strong> OrbitFlow is
            open-source software currently deployed on Stellar Testnet for
            demonstration, evaluation, and development. Testnet tokens (XLM)
            have no real-world monetary value.
          </p>
          <p>
            <strong>2. Non-Custodial &amp; Open Source:</strong> OrbitFlow is
            released under the MIT License. OrbitFlow does not act as a bank,
            custodian, broker, or tax advisor. Users are responsible for their
            own wallets, keys, and regulatory compliance.
          </p>
          <p>
            <strong>3. No Warranty:</strong> The software and Soroban smart
            contracts are provided &ldquo;as is&rdquo;, without warranty of any
            kind, express or implied.
          </p>
          <p className="text-xs font-mono text-zinc-500 pt-2">
            © 2026 OrbitFlow · MIT License
          </p>
        </div>
      </div>
    </main>
  );
}
