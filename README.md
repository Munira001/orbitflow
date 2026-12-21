# OrbitFlow

**Programmable business treasury, Protocol 30 muxed client deposits, RPC-verified x402 billing, and on-chain AI agent spending guardrails on Stellar.**

Built for **Stellar Hacks: Full Orbit (2026)** — designed for global agencies, SaaS teams, and AI application builders.

---

## Live on Stellar Testnet (Verifiable On-Chain)

| Artifact | Value / Explorer Link |
| --- | --- |
| **Live App (Vercel)** | https://orbitflow-taupe.vercel.app |
| **Network** | Stellar Testnet (Protocol 30 — *Bell*) |
| **Soroban Contract ID** | `CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6` |
| **Stellar Expert** | https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6 |
| **Stellar Lab** | https://lab.stellar.org/r/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6 |
| **Native XLM SAC Token** | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` |

### Verified Testnet Transaction Hashes
- **Contract Deployment:** [`c959cc86...0455`](https://stellar.expert/explorer/testnet/tx/c959cc86c479312bfd4a57b95e44bb6754e8def13f2a67de04a8b1bbdb6d0455)
- **Treasury Initialization:** [`21de217f...8098`](https://stellar.expert/explorer/testnet/tx/21de217ffeda8a4fcbf3a220cdc109fcca22adcd1869c818858923f189408098)
- **100 XLM Deposit & 70/20/10 Auto-Split:** [`949b02a6...1f52`](https://stellar.expert/explorer/testnet/tx/949b02a6ab670031b40092d614654e59fa148b887aefe2dc9977f336c9571f52)
- **12 XLM Autonomous Agent Spend:** [`d42c2e50...e959`](https://stellar.expert/explorer/testnet/tx/d42c2e502c408a208d18103971ae7e558366032bc1e145f4528db4620bd9e959)
- **Verified x402 API Settlement:** [`7dae0fd4...6898`](https://stellar.expert/explorer/testnet/tx/7dae0fd4b6a3fcb5c9662c3eb073ac793a09222fa566738e373d5002e7a66898)

---

## What OrbitFlow Does & Who It Is For

Global agencies, SaaS businesses, and AI API builders all face the same treasury headache: reconciling client/customer payments, setting aside cash for taxes and yield reserves, and letting automated software or AI agents pay vendors without risking the entire bank account.

OrbitFlow solves all four in **one Soroban smart contract**:

1. **Protocol 30 CAP-84 Muxed Contract Deposit Addresses (`W...`):** Register agency retainers or API customers on-chain and generate genuine SEP-23 / CAP-84 `W...` muxed contract addresses bound directly to our Soroban Contract ID (`@stellar/stellar-sdk@17.5.0`) with zero memo mistakes.
2. **Automated 3-Jar Treasury Splits:** Every incoming payment automatically splits atomically on-chain into **Operating Cash**, **Yield Reserve**, and **Tax Vault** — with **Agency (60/25/15)** and **AI App (70/20/10)** presets plus editable split rules.
3. **RPC-Verified Stellar x402 v2 Billing:** Paid API route (`/api/x402/inference`) returns HTTP `402 Payment Required` with `PAYMENT-REQUIRED` headers (`stellar:testnet`), settles into the Soroban contract, and decodes the transaction envelope directly from Soroban RPC to verify both `SUCCESS` and exact OrbitFlow contract invocation before unlocking.
4. **On-Chain AI Agent Guardrails & 1-Click Freeze:** Hard per-transaction caps, daily budgets, allowlisted payees, and an emergency `set_frozen` kill switch enforced directly by Soroban (`PerTxLimitExceeded #8`, `PayeeNotAllowed #7`, `VaultFrozen #6`).
5. **Multi-Wallet Connector:** Integrated `@creit.tech/stellar-wallets-kit` supporting **Varial (Freighter), Albedo, xBull, LOBSTR, Rabet, Hana, Fordefi, and Klever**.

---

## How to Run

### 1. Clone & Install
```bash
git clone https://github.com/Munira001/orbitflow.git
cd orbitflow
npm run install:web
cp web/.env.example web/.env.local
```

### 2. Environment Variables (`web/.env.example`)
Public Testnet contract and account IDs are pre-populated in `web/.env.example` so the app runs immediately for read-only treasury inspection, live x402 RPC proof verification, and wallet connection.

To execute live Testnet write transactions from the built-in demo buttons (`/api/x402/pay`, `/api/treasury/*`), fund Testnet accounts via Friendbot and set `ORBIT_ADMIN_SECRET`, `ORBIT_AGENT_SECRET`, and `ORBIT_CUSTOMER_SECRET` in `web/.env.local` (never commit secrets).

### 3. Start the App (One Command)
```bash
npm run dev
```
Open **http://localhost:3000**.

### 4. Run Soroban Smart Contract Unit Tests
```bash
npm run test:contract
```

---

## Honest Scope: What's Live vs. Roadmap

| Capability | Status | Details |
| --- | --- | --- |
| Soroban 3-jar auto-splits (`receive_payment`) | **Live on Testnet** | Atomic split into Operating / Yield / Tax with on-chain ledger log |
| AI agent caps, payee allowlist & emergency freeze | **Live on Testnet** | Enforced inside `contracts/orbitflow_treasury/src/lib.rs` |
| x402 v2 challenge & Soroban RPC envelope verification | **Live on Testnet** | Verifies tx `SUCCESS` + exact `CONTRACT_ID` invocation on Soroban RPC |
| Stellar Wallets Kit multi-wallet modal | **Live in UI** | Detects & connects Varial, Albedo, xBull, LOBSTR, Rabet, Hana, etc. |
| Browser-wallet signing for x402 payments | **Live on Testnet** | Connected wallets sign real `receive_payment` Soroban XDR via `StellarWalletsKit.signTransaction` (`/api/x402/prepare` + `/api/x402/submit`); Testnet Friendbot funding built in |
| External Blend v2.1 / DeFindex yield sweeping | **Roadmap** | Yield Reserve jar is tracked on-chain; external lending sweeps are post-hackathon |
| Protocol 30 CAP-84 muxed contract addresses (`W...`) | **Live on Testnet** | Generated via `@stellar/stellar-sdk@17.5.0` `Address.muxedContract` (`CONTRACT_ID` + 64-bit `customer_id`) |

---

## Repository Structure

```text
contracts/orbitflow_treasury/   # Rust Soroban smart contract + unit tests
web/src/app/api/treasury/       # Live Stellar Testnet Soroban API routes
web/src/app/api/x402/           # HTTP 402 challenge, RPC proof verifier & settlement
web/src/components/             # Stellar Warm Beige UI, Dashboard & Wallet modal
AGENTS.md                       # Machine-verifiable setup & curl test commands
```
