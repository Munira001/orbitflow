# AGENTS.md — OrbitFlow (Stellar Hacks: Full Orbit)

This file provides exact, machine-verifiable setup and test commands for judges and automated verification agents.

## Project Summary

**OrbitFlow** is a programmable business treasury and x402 settlement platform built on **Stellar Testnet (Soroban Protocol 30 — Bell)** for global agencies, SaaS teams, and AI applications.

- **Deployed Soroban Contract ID (Stellar Testnet):** `CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6`
- **Native XLM SAC Token (Testnet):** `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`
- **Stellar Expert:** https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6
- **Stellar Lab:** https://lab.stellar.org/r/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6

## Prerequisites

- Node.js 20+ and npm
- Rust toolchain (`wasm32v1-none` target) + Cargo (only needed to re-run Soroban contract unit tests or recompile WASM)

## One-Command Demo Startup

```bash
npm --prefix web install && cp web/.env.example web/.env.local && npm run dev
```

Open `http://localhost:3000`.

> **Environment Variables (`web/.env.example`):** Public Testnet contract/account IDs work out of the box for read-only treasury inspection, x402 challenge verification, and multi-wallet connection via Stellar Wallets Kit. To trigger server-signed Testnet demo writes (`/api/x402/pay`, `/api/treasury/agent-spend`, `/api/treasury/splits`, `/api/treasury/freeze`), supply funded Stellar Testnet secret keys in `web/.env.local` (never committed).

## Verification Commands

1. **Run Soroban smart contract unit tests (Rust):**
   ```bash
   npm run test:contract
   ```
2. **Build production Next.js app:**
   ```bash
   npm run build
   ```
3. **Verify live x402 HTTP 402 challenge (no proof -> HTTP 402):**
   ```bash
   curl -i "http://localhost:3000/api/x402/inference?customer_id=1001"
   ```
4. **Verify invalid proof is rejected (HTTP 402 `INVALID_HASH_FORMAT`):**
   ```bash
   curl -i -H "PAYMENT-SIGNATURE: deadbeef" "http://localhost:3000/api/x402/inference?customer_id=1001"
   ```
5. **Verify real Stellar Testnet Soroban tx unlocks paid response (HTTP 200 `verified_on_chain: true`):**
   ```bash
   curl -i -H "PAYMENT-SIGNATURE: 7dae0fd4b6a3fcb5c9662c3eb073ac793a09222fa566738e373d5002e7a66898" "http://localhost:3000/api/x402/inference?customer_id=1001"
   ```

## Honest Scope Disclosure

- **Live on Stellar Testnet:** Soroban Rust contract (`initialize`, `register_customer`, `receive_payment`, `update_split_rules`, `set_agent_policy`, `allow_payee`, `set_frozen`, `agent_spend`, `withdraw_jar`, `get_state`, `get_ledger`), RPC-verified x402 v2 proof decoding (verifies `SUCCESS` + exact contract invocation), and `@creit.tech/stellar-wallets-kit` multi-wallet connection UI.
- **Current Demo Limitation / Roadmap:** Backend write endpoints currently sign Testnet demo transactions using server-side `.env.local` Testnet keys rather than passing unsigned XDR back to the connected browser wallet; external Blend/DeFindex yield sweeping from the Yield Reserve jar is post-hackathon roadmap.
