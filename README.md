# OrbitFlow

**Programmable Treasury, Protocol 30 Muxed Customer Accounts, and x402 AI Agent Spending Controls on Stellar.**

Built for **Stellar Hacks: Full Orbit (2026)**.

OrbitFlow is an institutional smart business bank account for AI apps and global agencies on Stellar. Every customer or API endpoint receives a unique Stellar muxed deposit address backed by one Soroban contract, incoming x402 and invoice payments split atomically on-chain into **Operating Cash**, **Yield Reserve**, and **Tax Vault** jars, and autonomous AI agents spend from Operating Cash strictly within Soroban-enforced per-tx caps, daily caps, payee allowlists, and an instant kill switch.

---

## Live Stellar Testnet Deployment (Protocol 30 "Bell")

- **Network:** Stellar Testnet (`Test SDF Network ; September 2015`)
- **Soroban Contract ID:** `CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6`
- **Token Asset (Native XLM SAC):** `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`
- **Inspect Contract:**
  - [Stellar Expert (Testnet)](https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6)
  - [Stellar Lab](https://lab.stellar.org/r/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6)

### Verified On-Chain Testnet Transactions

| Action | Stellar Expert Link |
|---|---|
| Contract Deployment | [`c959cc86...`](https://stellar.expert/explorer/testnet/tx/c959cc86c479312bfd4a57b95e44bb6754e8def13f2a67de04a8b1bbdb6d0455) |
| Treasury Initialization (70/20/10, 50 XLM per-tx, 150 XLM daily) | [`21de217f...`](https://stellar.expert/explorer/testnet/tx/21de217ffeda8a4fcbf3a220cdc109fcca22adcd1869c818858923f189408098) |
| 100 XLM Customer Payment & Atomic 3-Jar Split (`70 / 20 / 10`) | [`949b02a6...`](https://stellar.expert/explorer/testnet/tx/949b02a6ab670031b41092d614654e59fa148b887aefe2dc9977f336c9571f52) |
| 12 XLM Autonomous AI Agent Vendor Spend | [`d42c2e50...`](https://stellar.expert/explorer/testnet/tx/d42c2e502c408a208d18103971ae7e558366032bc1e145f4528db4620bd9e959) |
| 20 XLM Live x402 Payment Settlement & Split | [`7dae0fd4...`](https://stellar.expert/explorer/testnet/tx/7dae0fd4b6a3fcb5c9662c3eb073ac793a09222fa566738e373d5002e7a66898) |

---

## Architecture

1. **Soroban Smart Contract (`contracts/orbitflow_treasury`)** — Written in Rust with `soroban-sdk = "30.0.0"`:
   - `register_customer(customer_id, label)` — Registers deterministic customer/endpoint muxed IDs.
   - `receive_payment(payer, customer_id, amount, reference)` — Transfers SEP-41 tokens on-chain and atomically splits funds into `Operating`, `YieldReserve`, and `TaxVault` jars in exact basis points (zero dust loss).
   - `update_split_rules(preset, operating_bps, yield_bps, tax_bps)` — Updates jar allocations and switches between `AiApp` and `Agency` presets.
   - `set_agent_policy`, `allow_payee`, `set_frozen`, `agent_spend` — Unbypassable on-chain spending guardrails (`PerTxLimitExceeded #8`, `DailyLimitExceeded #9`, `PayeeNotAllowed #7`, `VaultFrozen #5`).
2. **Real HTTP 402 x402 Endpoint (`web/src/app/api/x402/*`)**:
   - `GET /api/x402/inference` returns HTTP `402 Payment Required` with `X-Payment-Required` Stellar Testnet settlement metadata until a verified Stellar transaction hash is supplied in `X-Payment-Proof`.
   - `POST /api/x402/pay` executes a real Soroban `receive_payment()` transaction on Stellar Testnet and returns the explorer link.
3. **Web App (`web/`)** — Next.js 15, TypeScript, Tailwind CSS, `@stellar/stellar-sdk`:
   - Light & Dark institutional fintech UI with both **AI App Treasury** and **Agency Treasury** presets.
   - Live reads from Stellar Testnet RPC (`https://soroban-testnet.stellar.org`) and real transaction submission.

---

## How to Run

### 1. Run Soroban Contract Unit Tests (Rust)

```bash
cargo test
```

### 2. Start the Web App (1 Command)

```bash
cd web && cp .env.example .env.local && npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- **Read-only mode** works immediately out of the box against the live Testnet contract `CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6` with zero secrets.
- **To execute write transactions locally**, fund free Stellar Testnet keys via `stellar keys generate <name> --network testnet --fund` and add `ORBIT_ADMIN_SECRET`, `ORBIT_AGENT_SECRET`, and `ORBIT_CUSTOMER_SECRET` to `web/.env.local`.

---

## Honest Scope Notes

- **Real on-chain:** Soroban smart contract deployed on Stellar Testnet (Protocol 30), real SEP-41 Native XLM SAC transfers, atomic 3-jar basis-point splits, on-chain agent policy enforcement, emergency freeze, and real HTTP 402 challenge/settlement flow.
- **Simulated / preview:** The Yield Reserve jar tracks ring-fenced on-chain reserve balances and displays indicative Stellar DeFi APY (~4.8%); automated external Blend/DeFindex mainnet yield sweeping is planned for post-hackathon mainnet release.
