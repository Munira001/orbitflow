import { NextResponse } from "next/server";
import { parseContractError, submitSignedContractTx } from "@/lib/stellar";

/**
 * Broadcasts a browser-wallet-signed Soroban transaction XDR to Stellar Testnet RPC.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const signedXdr = String(body.signedXdr || "").trim();
    if (!signedXdr) {
      return NextResponse.json(
        { ok: false, error: "Missing signedXdr from wallet." },
        { status: 400 }
      );
    }
    const tx = await submitSignedContractTx(signedXdr);
    return NextResponse.json({
      ok: true,
      hash: tx.hash,
      explorerUrl: tx.explorerUrl,
      result: tx.result,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, ...parseContractError(raw) },
      { status: 400 }
    );
  }
}
