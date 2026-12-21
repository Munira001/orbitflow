import { NextResponse } from "next/server";
import {
  getMuxedDepositAddress,
  parseContractError,
  prepareUnsignedContractTx,
  sc,
  xlmToStroops,
} from "@/lib/stellar";

/**
 * Prepares an unsigned Stellar Testnet Soroban `receive_payment` transaction
 * for the user's connected browser wallet to sign via Stellar Wallets Kit.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const payer = String(body.payer || "").trim();
    const customerId = Number(body.customer_id || 1001);
    const amountXlm = Number(body.amount_xlm || 25);
    const reference = String(
      body.reference || `x402:wallet-${Date.now().toString().slice(-5)}`
    );

    if (!/^G[A-Z2-7]{55}$/.test(payer)) {
      return NextResponse.json(
        { ok: false, error: "Valid connected Stellar wallet address (G...) is required." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(amountXlm) || amountXlm <= 0) {
      return NextResponse.json(
        { ok: false, error: "Amount must be greater than 0 XLM." },
        { status: 400 }
      );
    }

    const prepared = await prepareUnsignedContractTx(payer, "receive_payment", [
      sc.addr(payer),
      sc.u64(customerId),
      sc.i128(xlmToStroops(amountXlm)),
      sc.str(reference),
    ]);

    return NextResponse.json({
      ok: true,
      xdr: prepared.xdr,
      networkPassphrase: prepared.networkPassphrase,
      customer_id: customerId,
      muxed_address: getMuxedDepositAddress(customerId),
      amount_xlm: amountXlm,
      reference,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    const hint =
      /not found|account/i.test(raw)
        ? "Connected wallet is not funded on Stellar Testnet yet. Click 'Fund Wallet (Friendbot)' first."
        : undefined;
    return NextResponse.json(
      { ok: false, ...parseContractError(raw), ...(hint ? { message: hint } : {}) },
      { status: 400 }
    );
  }
}
