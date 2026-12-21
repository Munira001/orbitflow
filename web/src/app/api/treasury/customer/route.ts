import { NextResponse } from "next/server";
import { getMuxedDepositAddress, invokeContract, parseContractError, sc } from "@/lib/stellar";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const customerId = Number(body.customer_id);
    const label = String(body.label || "").trim();
    if (!Number.isInteger(customerId) || customerId <= 0 || !label) {
      return NextResponse.json(
        { ok: false, error: "Provide a positive integer customer_id and non-empty label." },
        { status: 400 }
      );
    }

    const tx = await invokeContract("admin", "register_customer", [
      sc.u64(customerId),
      sc.str(label),
    ]);

    return NextResponse.json({
      ok: true,
      customer_id: customerId,
      label,
      muxed_address: getMuxedDepositAddress(customerId),
      hash: tx.hash,
      explorerUrl: tx.explorerUrl,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, ...parseContractError(raw) }, { status: 400 });
  }
}
