#!/usr/bin/env bash
set -euo pipefail

# OrbitFlow — 1-Command Stellar Mainnet USDC Deployment Script
# Prerequisites:
#   1. Stellar CLI 30+ (`stellar --version`) and Rust `wasm32v1-none` target
#   2. A funded Stellar Mainnet identity (e.g. `stellar keys generate orbit-mainnet`)
#   3. Complete an independent smart-contract security audit before handling real customer funds.

SOURCE_IDENTITY="${ORBIT_MAINNET_IDENTITY:-orbit-mainnet}"
# Native Circle USDC Stellar Asset Contract (Mainnet)
USDC_MAINNET_SAC="${ORBIT_MAINNET_TOKEN_ID:-CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75}"

echo "1/3 Building Soroban WASM (wasm32v1-none)..."
stellar contract build --package orbitflow_treasury

WASM_PATH="target/wasm32v1-none/release/orbitflow_treasury.wasm"
if [ ! -f "$WASM_PATH" ]; then
  echo "Error: WASM artifact not found at $WASM_PATH" >&2
  exit 1
fi

echo "2/3 Deploying OrbitFlow Treasury contract to Stellar Mainnet (identity: $SOURCE_IDENTITY)..."
CONTRACT_ID=$(stellar contract deploy \
  --wasm "$WASM_PATH" \
  --source "$SOURCE_IDENTITY" \
  --network mainnet)

echo "Deployed Mainnet Contract ID: $CONTRACT_ID"
echo "3/3 Next step: initialize with native Circle USDC SAC ($USDC_MAINNET_SAC):"
echo ""
echo "  stellar contract invoke --id $CONTRACT_ID --source $SOURCE_IDENTITY --network mainnet -- \\"
echo "    initialize \\"
echo "    --admin <ADMIN_G_ADDRESS> \\"
echo "    --token $USDC_MAINNET_SAC \\"
echo "    --agent <AGENT_G_ADDRESS> \\"
echo "    --preset 1 \\"
echo "    --per_tx_limit 500000000 \\"
echo "    --daily_limit 1500000000"
echo ""
echo "Then point web/.env.local at:"
echo "  STELLAR_NETWORK=mainnet"
echo "  STELLAR_RPC_URL=https://mainnet.sorobanrpc.com"
echo "  STELLAR_NETWORK_PASSPHRASE=\"Public Global Stellar Network ; September 2015\""
echo "  NEXT_PUBLIC_CONTRACT_ID=$CONTRACT_ID"
echo "  NEXT_PUBLIC_TOKEN_ID=$USDC_MAINNET_SAC"
