import { NextResponse } from "next/server";
import { ADDRESSES, invokeContract, parseContractError, sc, xlmToStroops } from "@/lib/stellar";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const scenario = String(body.scenario || "valid");
    const amountXlm = Number(body.amount_xlm || (scenario === "over_limit" ? 95 : 8));
    const reference = String(
      body.reference ||
        (scenario === "over_limit"
          ? "x402:rogue-overspend-attempt"
          : scenario === "unapproved_payee"
          ? "x402:unverified-external-wallet"
          : "x402:vendor-data-api")
    );

    const payee =
      scenario === "unapproved_payee"
        ? ADDRESSES.rogue
        : String(body.payee || ADDRESSES.vendor);

    const tx = await invokeContract("agent", "agent_spend", [
      sc.addr(ADDRESSES.agent),
      sc.addr(payee),
      sc.i128(xlmToStroops(amountXlm)),
      sc.str(reference),
    ]);

    return NextResponse.json({
      ok: true,
      status: "SETTLED_ON_CHAIN",
      scenario,
      payee,
      amount_xlm: amountXlm,
      reference,
      hash: tx.hash,
      explorerUrl: tx.explorerUrl,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    const parsed = parseContractError(raw);
    return NextResponse.json(
      {
        ok: false,
        status: "BLOCKED_ON_CHAIN",
        ...parsed,
      },
      { status: 403 }
    );
  }
}
