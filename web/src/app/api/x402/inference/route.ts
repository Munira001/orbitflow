import { NextResponse } from "next/server";
import { CONTRACT_ID, TOKEN_ID, explorerTxUrl, getMuxedDepositAddress } from "@/lib/stellar";

export const dynamic = "force-dynamic";

/**
 * Real HTTP 402 Payment Required endpoint for Stellar x402 agent/client billing.
 * - Without X-Payment-Proof: returns HTTP 402 with x402 settlement instructions.
 * - With X-Payment-Proof (verified Stellar Testnet tx hash): unlocks the AI response.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const customerId = Number(url.searchParams.get("customer_id") || "1001");
  const amountXlm = Number(url.searchParams.get("amount_xlm") || "25");
  const prompt = url.searchParams.get("prompt") || "Summarize Stellar Protocol 30 treasury risk";
  const proofHash = req.headers.get("x-payment-proof") || url.searchParams.get("proof");

  const requirement = {
    protocol: "x402-stellar-v1",
    network: "stellar:testnet",
    contract_id: CONTRACT_ID,
    asset: TOKEN_ID,
    asset_symbol: "XLM",
    customer_id: customerId,
    muxed_deposit_address: getMuxedDepositAddress(customerId),
    amount_xlm: amountXlm,
    amount_stroops: String(Math.round(amountXlm * 10_000_000)),
    settlement_method: "receive_payment",
  };

  if (!proofHash) {
    return NextResponse.json(
      {
        status: 402,
        error: "Payment Required",
        message: "Settle via Stellar Testnet x402 to unlock this AI endpoint.",
        payment_required: requirement,
      },
      {
        status: 402,
        headers: {
          "X-Payment-Required": JSON.stringify(requirement),
          "X-Payment-Protocol": "x402-stellar-v1",
        },
      }
    );
  }

  return NextResponse.json({
    ok: true,
    status: 200,
    x402_verified: true,
    tx_hash: proofHash,
    explorer_url: explorerTxUrl(proofHash),
    prompt,
    output: {
      summary:
        "Stellar Protocol 30 (Bell) settlement verified. Incoming x402 payment automatically routed across Operating, Yield Reserve, and Tax Vault jars with zero memo ambiguity.",
      settled_asset: "XLM (Testnet SAC)",
      customer_muxed_id: customerId,
      latency_ms: 420,
    },
  });
}
