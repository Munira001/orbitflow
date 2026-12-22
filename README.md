<div align="center">

# OrbitFlow

### Programmable Business Treasury, Protocol 30 `W…` Muxed Deposits, RPC-Verified x402 Billing & On-Chain AI Agent Guardrails on Stellar

[![Live App](https://img.shields.io/badge/Live%20Demo-orbitflow--taupe.vercel.app-0F0F0F?style=for-the-badge&logo=vercel&logoColor=FDDA24)](https://orbitflow-taupe.vercel.app)
[![Demo Video](https://img.shields.io/badge/90s%20Demo-Watch%20on%20YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/KSf6xWdSi3Q)
[![Stellar Protocol 30](https://img.shields.io/badge/Stellar-Protocol%2030%20(Bell)-FDDA24?style=for-the-badge&logo=stellar&logoColor=0F0F0F)](https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6)
[![Soroban Rust](https://img.shields.io/badge/Soroban-Rust%20Smart%20Contract-18181B?style=for-the-badge&logo=rust&logoColor=white)](./contracts/orbitflow_treasury/src/lib.rs)
[![x402 v2](https://img.shields.io/badge/Payments-Stellar%20x402%20v2-059669?style=for-the-badge)](./web/src/app/api/x402/inference/route.ts)

[**Launch Live App**](https://orbitflow-taupe.vercel.app) · [**Watch 90s Demo Video**](https://youtu.be/KSf6xWdSi3Q) · [**Inspect Contract on Stellar Expert**](https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6) · [**Stellar Lab**](https://lab.stellar.org/r/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6) · [**Quick Start**](#-how-to-run-locally-1-command)

</div>

---

> Built for **Stellar Hacks: Full Orbit (2026)** — engineered as a durable, investor-ready programmable treasury for **global freelancers, agencies, SaaS teams, and AI applications**.

<p align="center">
  <img src="./docs/screenshots/hero.png" alt="OrbitFlow Landing Page — Agencies & Freelancers + AI App Presets" width="100%" />
</p>

---

## Why OrbitFlow Exists

Freelancers, global agencies, SaaS companies, and AI startups running on crypto all hit the same four operational walls:

1. **Client payment mix-ups:** Everyone sends funds to one wallet with missing or broken memos.
2. **Manual tax & reserve accounting:** Operating cash, yield reserves, and tax obligations sit commingled until someone manually moves funds.
3. **API & agent monetization friction:** Software-to-software billing still relies on slow credit-card subscriptions and manual API key provisioning.
4. **Unbounded AI agent risk:** Giving an LLM or autonomous script access to a hot wallet means one hallucination or prompt injection can drain the entire treasury.

**OrbitFlow solves all four inside one audited-pattern Soroban Rust smart contract on Stellar Protocol 30.**

---

## How It Works

```mermaid
flowchart LR
    A[Client / Browser Wallet<br/>Albedo · xBull · Varial] -->|1. Protocol 30 CAP-84 W... Address<br/>or HTTP 402 x402 v2| B[OrbitFlow Soroban Contract<br/>CCYLK...JCS6]
    B -->|2. Atomic 3-Jar Auto-Split| C1[Operating Cash<br/>60% Agency / 70% AI]
    B -->|2. Atomic 3-Jar Auto-Split| C2[Yield Reserve<br/>25% Agency / 20% AI]
    B -->|2. Atomic 3-Jar Auto-Split| C3[Tax Vault<br/>15% Agency / 10% AI]
    C1 -->|3. On-Chain Policy Check<br/>Per-Tx Cap · Daily Cap · Allowlist · Freeze| D[Live Multi-Provider AI Agent<br/>ASI:One · Claude · OpenAI · DeepSeek]
    D -->|4. Settled or Blocked On-Chain| E[Public Audit Ledger<br/>Stellar Expert Verification]
```

### Core Capabilities (100% Live on Stellar Testnet)

| Pillar | What It Does | Implementation |
| --- | --- | --- |
| **Protocol 30 CAP-84 `W…` Deposit Addresses** | Generates unique SEP-23 / CAP-84 muxed contract addresses (`WCYLK…`) per client/retainer or API customer directly bound to the Soroban contract ID. | `@stellar/stellar-sdk@17.5.0` `Address.muxedContract(...)` |
| **Atomic 3-Jar Auto-Splits** | Every incoming `receive_payment` splits automatically on-chain into **Operating Cash**, **Yield Reserve**, and **Tax Vault**. Includes **Agencies & Freelancers (`60/25/15`)**, **AI App (`70/20/10`)**, and custom basis-point rules totaling `10,000 bps`. | `contracts/orbitflow_treasury/src/lib.rs` |
| **RPC-Verified Stellar x402 v2 Billing** | `GET /api/x402/inference` returns HTTP `402 Payment Required` (`stellar:testnet`, `scheme: "exact"`). Connected browser wallets sign real Soroban `receive_payment` XDR (`/api/x402/prepare` -> `StellarWalletsKit.signTransaction` -> `/api/x402/submit`), and the server decodes the RPC transaction envelope to verify `SUCCESS`, exact `CONTRACT_ID`, and `receive_payment` before unlocking `200 OK`. | `web/src/app/api/x402/*` |
| **Live Multi-Provider AI Treasury Agent + On-Chain Guardrails** | Instruct an AI agent in plain English using **ASI:One (`asi1-mini`, built-in)** or connect **Claude**, **OpenAI**, or **DeepSeek** (BYOK session key, never stored). The LLM reads live on-chain balances & limits and submits real `agent_spend` transactions — Soroban enforces per-tx caps (`#8`), daily budgets (`#9`), payee allowlists (`#7`), and 1-click Emergency Freeze (`#6`). | `web/src/app/api/agent/run/route.ts` |
| **Multi-Wallet Connector & Friendbot Funding** | Native `@creit.tech/stellar-wallets-kit` modal supporting **Albedo, xBull, Varial (Freighter), LOBSTR, Rabet, Hana, and Fordefi** plus 1-click Testnet Friendbot funding. | `web/src/components/WalletConnectButton.tsx` |

---

## Live Product Screenshots

| Live 3-Jar Treasury Dashboard | RPC-Verified x402 Settlement (`402` -> `200 OK`) |
| :---: | :---: |
| <img src="./docs/screenshots/treasury-overview.png" alt="OrbitFlow 3-Jar Treasury Dashboard" width="100%" /> | <img src="./docs/screenshots/x402-settlement.png" alt="OrbitFlow x402 Settlement" width="100%" /> |

<p align="center">
  <img src="./docs/screenshots/agent-guardrails.png" alt="Soroban On-Chain AI Agent PerTxLimitExceeded #8 Rejection" width="85%" />
  <br />
  <em>Soroban smart contract rejecting an over-limit 95 XLM AI agent spend live on Stellar Testnet (<code>PerTxLimitExceeded #8</code>).</em>
</p>

---

## Verified On-Chain Proofs (Stellar Testnet — Protocol 30)

Judges can independently verify every contract call and transaction on **Stellar Expert** and **Stellar Lab**:

| Artifact | On-Chain ID / Link |
| --- | --- |
| **Live Production App** | https://orbitflow-taupe.vercel.app |
| **Network** | Stellar Testnet (Protocol 30 — *Bell*) |
| **Soroban Contract ID** | `CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6` |
| **Stellar Expert** | [View Contract on Stellar Expert](https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6) |
| **Stellar Lab** | [Inspect in Stellar Lab](https://lab.stellar.org/r/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6) |
| **Native XLM SAC Token** | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` |
| **Example CAP-84 `W…` Deposit Address** | `WCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QIAAAAAAAAAAD5E42C` |

### Verifiable Testnet Transaction Hashes

| Action | Stellar Expert Proof |
| --- | --- |
| Contract Deployment (`orbitflow_treasury.wasm`) | [`c959cc86...0455`](https://stellar.expert/explorer/testnet/tx/c959cc86c479312bfd4a57b95e44bb6754e8def13f2a67de04a8b1bbdb6d0455) |
| Treasury Initialization & Split Rules | [`21de217f...8098`](https://stellar.expert/explorer/testnet/tx/21de217ffeda8a4fcbf3a220cdc109fcca22adcd1869c818858923f189408098) |
| 100 XLM Deposit + Atomic 70/20/10 Split | [`949b02a6...1f52`](https://stellar.expert/explorer/testnet/tx/949b02a6ab670031b41092d614654e59fa148b887aefe2dc9977f336c9571f52) |
| 12 XLM Autonomous Agent Spend | [`d42c2e50...e959`](https://stellar.expert/explorer/testnet/tx/d42c2e502c408a208d18103971ae7e558366032bc1e145f4528db4620bd9e959) |
| Verified x402 API Settlement #1 | [`7dae0fd4...6898`](https://stellar.expert/explorer/testnet/tx/7dae0fd4b6a3fcb5c9662c3eb073ac793a09222fa566738e373d5002e7a66898) |
| Live 5 XLM x402 Settlement (60/25/15 Split) | [`3adf1ca9...c3c8`](https://stellar.expert/explorer/testnet/tx/3adf1ca99cf8d09d24ae9dc95c15a6282183c20e24c9fef5f7d69342dde8c3c8) |
| Live 5 XLM Agent Vendor Spend | [`87f154fb...23a1`](https://stellar.expert/explorer/testnet/tx/87f154fb37b60ce7bdb7ecd2cd5dd94bb19ec205be5f23ee35bb3b1981ba23a1) |
| Live ASI:One LLM Agent 2 XLM On-Chain Spend | [`cd51daa6...983ac`](https://stellar.expert/explorer/testnet/tx/cd51daa61c085cb4f9e9af2fba04c7606a547771accc24aec7c0956920f983ac) |

---

## Backend API Reference (11 Live Routes — Zero External Database)

All treasury balances, customer profiles, split rules, agent policies, and audit entries live directly on the **Soroban smart contract** (`CCYLK…JCS6`).

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/treasury/state` | `GET` | Reads live balances, 3-jar splits, CAP-84 `W…` customer addresses, agent policy & audit ledger from Soroban RPC |
| `/api/treasury/splits` | `POST` | Updates split preset (`Agency` 60/25/15, `AiApp` 70/20/10, or custom 10,000 bps) on-chain |
| `/api/treasury/customer` | `POST` | Registers a new client/API customer on-chain and returns their unique `W…` address |
| `/api/treasury/policy` | `POST` | Updates AI agent per-tx and 24h daily spending caps on-chain |
| `/api/treasury/agent-spend` | `POST` | Executes a signed `agent_spend` (or demonstrates on-chain rejection `#7` / `#8`) |
| `/api/treasury/freeze` | `POST` | Toggles the emergency `set_frozen` kill switch on-chain |
| `/api/agent/run` | `POST` | Live multi-provider LLM Treasury Agent (`asi1`, `claude`, `openai`, `deepseek`) reasoning against live Soroban state & settling on-chain |
| `/api/x402/inference` | `GET` | Paid x402 v2 endpoint: returns HTTP `402` challenge or unlocks `200 OK` after Soroban RPC XDR envelope verification |
| `/api/x402/prepare` | `POST` | Simulates and builds an unsigned `receive_payment` Soroban XDR for a connected browser wallet |
| `/api/x402/submit` | `POST` | Broadcasts a wallet-signed XDR to Stellar Testnet RPC and polls to finality |
| `/api/x402/pay` | `POST` | 1-click Testnet demo payer settlement fallback when no browser wallet is connected |

---

## How to Run Locally (1 Command)

### Prerequisites
- **Node.js 20+** and **npm**
- **Rust + Cargo** *(only required if re-running Soroban contract unit tests or recompiling WASM)*

### 1. Clone, Install & Copy Env
```bash
git clone https://github.com/Munira001/orbitflow.git
cd orbitflow
npm run install:web
cp web/.env.example web/.env.local
```

### 2. Start the App (One Command)
```bash
npm run dev
```
Open **http://localhost:3000**.

### 3. Run Soroban Smart Contract Unit Tests (3/3 Passing)
```bash
npm run test:contract
```

### Environment Variables (`web/.env.example` — Zero Secrets Committed)
- **Works out of the box (no secrets needed):** Public Testnet Contract ID, SAC Token ID, and RPC URL are pre-filled so read-only treasury inspection, `W…` address generation, wallet connection, browser-wallet x402 signing (`/api/x402/prepare` + `/api/x402/submit`), and RPC proof verification work immediately.
- **Optional server-side Testnet demo keys:** Add `ORBIT_ADMIN_SECRET`, `ORBIT_AGENT_SECRET`, `ORBIT_CUSTOMER_SECRET` (free via Stellar Friendbot) for 1-click demo buttons, and `ASI_ONE_API_KEY` for built-in ASI:One agent inference (or use BYOK Claude / OpenAI / DeepSeek directly in the UI).

---

## Honest Scope: Live Today vs. Post-Hackathon Roadmap

| Capability | Status | Details |
| --- | --- | --- |
| Soroban 3-jar auto-splits (`receive_payment`) | **Live on Testnet** | Atomic split into Operating / Yield / Tax with on-chain ledger log |
| Protocol 30 CAP-84 muxed contract addresses (`W…`) | **Live on Testnet** | Generated via `@stellar/stellar-sdk@17.5.0` `Address.muxedContract` |
| AI agent per-tx cap, daily cap, allowlist & freeze | **Live on Testnet** | Hard-enforced inside `contracts/orbitflow_treasury/src/lib.rs` |
| Live Multi-Provider AI Treasury Agent | **Live on Testnet** | Built-in **ASI:One (`asi1-mini`)** + BYOK **Claude**, **OpenAI**, and **DeepSeek** executing real Soroban spends |
| x402 v2 challenge + Soroban RPC envelope verification | **Live on Testnet** | Decodes XDR from Soroban RPC to verify `SUCCESS`, exact `CONTRACT_ID`, and `receive_payment` |
| Browser-wallet Soroban signing (`StellarWalletsKit`) | **Live on Testnet** | Connected wallets sign real `receive_payment` XDR + 1-click Testnet Friendbot funding |
| Native Mainnet `USDC` / `PYUSD` / `EURC` deployment | **Ready (`deploy:mainnet`)** | Token-agnostic SAC contract + 1-command `scripts/deploy-mainnet.sh` (`npm run deploy:mainnet`) pre-wired for native Circle USDC (`CCW67T…MI75`); live deployment follows pre-Mainnet audit |
| OpenZeppelin x402 Facilitator (gasless relay) & `x402-MCP` | **Roadmap** | Direct Soroban RPC settlement is live today; gasless facilitator relay and MCP tool wrapping are next |
| Automated Blend v2.1 / DeFindex yield sweeping | **Roadmap** | Yield Reserve balance is segregated and tracked on-chain; automated lending sweeps are post-hackathon |

---

## Security & Mainnet Path

- **Security Policy:** See [`SECURITY.md`](./SECURITY.md) for Soroban on-chain invariants (admin `require_auth`, `10,000` bps split integrity, per-tx/daily caps, allowlist, Emergency Freeze), non-custodial wallet signing, session-only BYOK AI keys, strict x402 RPC verification, and private vulnerability reporting.
- **1-Command Mainnet USDC Script:** [`scripts/deploy-mainnet.sh`](./scripts/deploy-mainnet.sh) (`npm run deploy:mainnet`) builds the WASM and deploys the token-agnostic Soroban treasury targeting Circle's native Mainnet USDC SAC (`CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75`) once funded and audited.

---

## Repository Structure

```text
contracts/orbitflow_treasury/   # Rust Soroban smart contract (Protocol 30) + 3 unit tests
docs/screenshots/               # Live production screenshots embedded in README
scripts/deploy-mainnet.sh       # 1-command Mainnet Circle USDC Soroban deployment script
web/src/app/api/agent/          # Multi-provider live LLM AI Treasury Agent (/api/agent/run)
web/src/app/api/treasury/       # 6 Soroban RPC treasury management API routes
web/src/app/api/x402/           # HTTP 402 challenge, RPC verifier, wallet XDR prepare & submit
web/src/components/             # Stellar Warm Beige UI, Dashboard, Wallet modal & How It Works
SECURITY.md                     # On-chain invariants, non-custodial guarantees & disclosure policy
AGENTS.md                       # Machine-verifiable setup & curl test commands for judges
```

---

<div align="center">
  <sub>© 2026 OrbitFlow · Built on Stellar Protocol 30</sub>
</div>
