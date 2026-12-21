import { NextResponse } from "next/server";
import { invokeContract, parseContractError, sc } from "@/lib/stellar";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const presetVal = body.preset === "Agency" ? 1 : 0;
    const operatingBps = Number(body.operating_bps);
    const yieldBps = Number(body.yield_bps);
    const taxBps = Number(body.tax_bps);

    if (operatingBps + yieldBps + taxBps !== 10_000) {
      return NextResponse.json(
        { ok: false, error: "Split basis points must total exactly 10,000 (100%)." },
        { status: 400 }
      );
    }

    const tx = await invokeContract("admin", "update_split_rules", [
      sc.u32(presetVal),
      sc.u32(operatingBps),
      sc.u32(yieldBps),
      sc.u32(taxBps),
    ]);

    return NextResponse.json({
      ok: true,
      hash: tx.hash,
      explorerUrl: tx.explorerUrl,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, ...parseContractError(raw) }, { status: 400 });
  }
}
