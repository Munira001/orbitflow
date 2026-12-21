import { NextResponse } from "next/server";
import {
  CONTRACT_ID,
  TOKEN_ID,
  explorerTxUrl,
  getMuxedDepositAddress,
  verifyTestnetTransaction,
} from "@/lib/stellar";

export const dynamic = "force-dynamic";

/**
 * Official-style HTTP 402 Payment Required endpoint for Stellar x402 billing.
 * - Without PAYMENT-SIGNATURE / X-Payment-Proof: returns HTTP 402 with PAYMENT-REQUIRED header.
 * - With tx hash proof: verifies the transaction live on Stellar Testnet Soroban RPC before unlocking.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const customerId = Number(url.searchParams.get("customer_id") || "1001");
  const amountXlm = Number(url.searchParams.get("amount_xlm") || "25");
  const prompt =
    url.searchParams.get("prompt") || "Summarize Stellar Protocol 30 treasury risk";

  const proofHash =
    req.headers.get("payment-signature") ||
    req.headers.get("x-payment-proof") ||
    url.searchParams.get("proof");

  const requirement = {
    x402Version: 2,
    scheme: "exact",
    network: "stellar:testnet",
    payTo: CONTRACT_ID,
    asset: TOKEN_ID,
    assetSymbol: "XLM",
    customerId,
    muxedDepositAddress: getMuxedDepositAddress(customerId),
    amountXlm,
    maxAmountRequired: String(Math.round(amountXlm * 10_000_000)),
    settlementMethod: "receive_payment",
  };

  if (!proofHash) {
    return NextResponse.json(
      {
        status: 402,
        error: "Payment Required",
        message: "Settle via Stellar Testnet x402 to unlock this endpoint.",
        payment_required: requirement,
      },
      {
        status: 402,
        headers: {
          "PAYMENT-REQUIRED": JSON.stringify(requirement),
          "X-Payment-Required": JSON.stringify(requirement),
          "X-Payment-Protocol": "x402-stellar-v2",
        },
      }
    );
  }

  // Verify the submitted Stellar Testnet tx hash directly on Soroban RPC
  const verification = await verifyTestnetTransaction(proofHash);
  if (!verification.verified) {
    return NextResponse.json(
      {
        ok: false,
        status: 402,
        error: "Invalid Payment Proof",
        verification_status: verification.status,
        message:
          "Transaction hash was not confirmed as SUCCESS on Stellar Testnet Soroban RPC.",
        payment_required: requirement,
      },
      {
        status: 402,
        headers: {
          "PAYMENT-REQUIRED": JSON.stringify(requirement),
        },
      }
    );
  }

  return NextResponse.json({
    ok: true,
    status: 200,
    x402_verified: true,
    verified_on_chain: true,
    verified_ledger: verification.ledger,
    tx_hash: proofHash,
    explorer_url: explorerTxUrl(proofHash),
    prompt,
    output: {
      summary:
        "Stellar Protocol 30 (Bell) settlement verified on-chain via Soroban RPC. Incoming x402 payment automatically routed across Operating Cash, Yield Reserve, and Tax Vault jars with zero memo ambiguity.",
      settled_asset: "XLM (Testnet SAC)",
      customer_muxed_id: customerId,
      ledger: verification.ledger,
    },
  });
}
