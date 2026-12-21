# Security Policy — OrbitFlow

Security is foundational to **OrbitFlow**. Because OrbitFlow handles programmable business treasury splits, x402 payment verification, and autonomous AI agent spending, critical enforcement lives **on-chain inside the Soroban Rust smart contract** rather than trusting client or LLM behavior.

---

## On-Chain Smart Contract Security Model (`orbitflow_treasury`)

Every financial invariant is enforced directly inside `contracts/orbitflow_treasury/src/lib.rs` on Stellar Protocol 30:

1. **Admin Authorization (`require_auth`):** Only the configured treasury `admin` address can modify 3-jar split rules (`update_split_rules`), change AI agent spending caps (`set_agent_policy`), update the approved vendor allowlist (`allow_payee`), withdraw jar balances (`withdraw_jar`), or toggle the emergency kill switch (`set_frozen`).
2. **Exact Basis-Point Split Integrity:** Incoming `receive_payment` splits must sum to exactly `10,000` basis points (`100%`) with positive amounts, preventing rounding leakage or misconfigured splits.
3. **Hard AI Agent Guardrails (Zero Trust in LLMs):**
   - **Per-Transaction Cap (`PerTxLimitExceeded #8`):** Single spends exceeding `per_tx_limit` are rejected on-chain even if an LLM is prompt-injected or hallucinates.
   - **24-Hour Daily Budget (`DailyLimitExceeded #9`):** Rolling ledger-day spend totals are tracked and enforced on-chain.
   - **Strict Payee Allowlist (`PayeeNotAllowed #7`):** Agent transfers to any unapproved Stellar address are rejected by Soroban.
   - **Operating-Jar Isolation:** AI agents can only spend from **Operating Cash** — **Yield Reserve** and **Tax Vault** jars are completely unreachable by agent calls.
   - **1-Click Emergency Kill Switch (`VaultFrozen #6`):** `set_frozen(true)` immediately halts all autonomous agent spending on-chain.

---

## Application & API Security Controls

- **Zero Secrets Committed:** `.env.local` is gitignored; `web/.env.example` contains only public Stellar Testnet contract/account IDs and blank placeholders.
- **Non-Custodial Browser Wallet Signing:** OrbitFlow never requests, sees, or stores wallet seed phrases or private keys. Connected wallets (**Albedo, xBull, Varial, LOBSTR, Rabet, Hana, Fordefi**) sign Soroban `receive_payment` XDR inside their own extension/popup via `StellarWalletsKit.signTransaction`.
- **BYOK AI Provider Keys (Session-Only):** When users select **Claude**, **OpenAI**, or **DeepSeek** in Agent Controls, their API key is forwarded only for that single `/api/agent/run` request in memory and is never persisted to disk, databases, or logs.
- **Strict x402 RPC Envelope Verification:** `/api/x402/inference` does not trust client-claimed payment hashes. It queries Stellar Soroban RPC (`getTransaction`), verifies `SUCCESS`, and decodes the transaction XDR envelope to confirm exact invocation of `CONTRACT_ID` + `receive_payment` before returning `200 OK`.

---

## Testnet vs. Mainnet Scope

- **Current Deployment:** Stellar **Testnet** (`CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6`) using free Testnet XLM for hackathon evaluation and testing.
- **Before Mainnet Launch:** An independent third-party Soroban smart contract security audit, hardware-multisig admin controls, and formal invariant/fuzz testing will be completed prior to handling real Mainnet `USDC` / `PYUSD` / `EURC` funds.

---

## Reporting a Vulnerability

If you discover a security vulnerability in OrbitFlow's Soroban smart contract or web application:

1. **Do not open a public GitHub issue** with exploit details.
2. Report privately via **GitHub Security Advisories** on [`Munira001/orbitflow`](https://github.com/Munira001/orbitflow/security/advisories/new) or contact the project maintainer directly.
3. Include reproduction steps, affected file/contract method, and potential impact. Valid reports will be acknowledged promptly and remediated before public disclosure.
