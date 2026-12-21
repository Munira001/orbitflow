import { NextResponse } from "next/server";
import { ADDRESSES, invokeContract, parseContractError, sc, xlmToStroops } from "@/lib/stellar";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const perTxXlm = Number(body.per_tx_limit_xlm);
    const dailyXlm = Number(body.daily_limit_xlm);

    if (!Number.isFinite(perTxXlm) || !Number.isFinite(dailyXlm) || perTxXlm <= 0 || dailyXlm < perTxXlm) {
      return NextResponse.json(
        { ok: false, error: "Daily cap must be >= per-tx cap and both > 0." },
        { status: 400 }
      );
    }

    const tx = await invokeContract("admin", "set_agent_policy", [
      sc.addr(ADDRESSES.agent),
      sc.i128(xlmToStroops(perTxXlm)),
      sc.i128(xlmToStroops(dailyXlm)),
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
