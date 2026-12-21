# AGENTS.md — OrbitFlow (Stellar Hacks: Full Orbit)

This file provides exact, machine-verifiable setup and test commands for judges and automated verification agents.

## Project Summary

**OrbitFlow** is a programmable business treasury, Protocol 30 `W…` muxed deposit, RPC-verified x402 billing, and live AI agent guardrail platform built on **Stellar Testnet (Soroban Protocol 30 — Bell)** for freelancers, global agencies, SaaS teams, and AI applications.

- **Live Production App:** https://orbitflow-taupe.vercel.app
- **Public GitHub Repo:** https://github.com/Munira001/orbitflow
- **Deployed Soroban Contract ID (Stellar Testnet):** `CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6`
- **Native XLM SAC Token (Testnet):** `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`
- **Stellar Expert:** https://stellar.expert/explorer/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6
- **Stellar Lab:** https://lab.stellar.org/r/testnet/contract/CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6

## Prerequisites

- Node.js 20+ and npm
- Rust toolchain (`wasm32v1-none` target) + Cargo *(only needed to re-run Soroban contract unit tests or recompile WASM)*

## One-Command Demo Startup

```bash
npm --prefix web install && cp web/.env.example web/.env.local && npm run dev
```

Open `http://localhost:3000`.

> **Environment Variables (`web/.env.example`):** Public Testnet contract/account IDs work out of the box for read-only treasury inspection, CAP-84 `W…` address generation, x402 RPC verification, and browser-wallet signing (`/api/x402/prepare` + `/api/x402/submit`). Optional Testnet demo signer secrets (`ORBIT_ADMIN_SECRET`, `ORBIT_AGENT_SECRET`, `ORBIT_CUSTOMER_SECRET`) and `ASI_ONE_API_KEY` enable 1-click demo buttons and the built-in ASI:One agent (users can also supply BYOK Claude, OpenAI, or DeepSeek keys per session in the UI). Never commit secrets.

## Verification Commands

1. **Run Soroban smart contract unit tests (Rust — 3/3 passing):**
   ```bash
   npm run test:contract
   ```
2. **Build production Next.js app:**
   ```bash
   npm run build
   ```
3. **Verify live x402 HTTP 402 challenge (no proof -> HTTP 402):**
   ```bash
   curl -i "https://orbitflow-taupe.vercel.app/api/x402/inference?customer_id=1001"
   ```
4. **Verify invalid proof is rejected (HTTP 402 `INVALID_HASH_FORMAT`):**
   ```bash
   curl -i -H "PAYMENT-SIGNATURE: deadbeef" "https://orbitflow-taupe.vercel.app/api/x402/inference?customer_id=1001"
   ```
5. **Verify real Stellar Testnet Soroban tx unlocks paid response (HTTP 200 `verified_on_chain: true`):**
   ```bash
   curl -i -H "PAYMENT-SIGNATURE: 3adf1ca99cf8d09d24ae9dc95c15a6282183c20e24c9fef5f7d69342dde8c3c8" "https://orbitflow-taupe.vercel.app/api/x402/inference?customer_id=1001"
   ```
6. **Verify live AI Treasury Agent on-chain guardrail rejection (`PayeeNotAllowed #7`):**
   ```bash
   curl -sS -X POST "https://orbitflow-taupe.vercel.app/api/agent/run" \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Send 5 XLM to an unapproved external wallet","provider":"asi1"}'
   ```

## Honest Scope Disclosure

- **Live on Stellar Testnet:** Soroban Rust contract (`initialize`, `register_customer`, `receive_payment`, `update_split_rules`, `set_agent_policy`, `allow_payee`, `set_frozen`, `agent_spend`, `withdraw_jar`, `get_state`, `get_ledger`), Protocol 30 CAP-84 `W…` muxed contract addresses (`@stellar/stellar-sdk@17.5.0`), RPC-verified x402 v2 envelope decoding, browser-wallet Soroban transaction signing (`StellarWalletsKit.signTransaction` via `/api/x402/prepare` + `/api/x402/submit`), and multi-provider live AI Treasury Agent (`ASI:One` built-in + BYOK `Claude`, `OpenAI`, `DeepSeek`).
- **Post-Hackathon Roadmap:** Mainnet Circle `USDC` / `PYUSD` / `EURC` deployment (contract is already token-agnostic via SAC `token::Client`), OpenZeppelin x402 Facilitator gasless relay + `x402-MCP`, and automated Blend v2.1 / DeFindex yield sweeping from the Yield Reserve jar.
