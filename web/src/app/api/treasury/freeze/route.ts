import { NextResponse } from "next/server";
import { invokeContract, parseContractError, sc } from "@/lib/stellar";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const frozen = Boolean(body.frozen);

    const tx = await invokeContract("admin", "set_frozen", [sc.bool(frozen)]);
    return NextResponse.json({
      ok: true,
      frozen,
      hash: tx.hash,
      explorerUrl: tx.explorerUrl,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, ...parseContractError(raw) }, { status: 400 });
  }
}
