import { NextResponse } from "next/server";
import {
  ADDRESSES,
  CONTRACT_ID,
  TOKEN_ID,
  explorerContractUrl,
  getMuxedDepositAddress,
  readContract,
  stroopsToXlm,
} from "@/lib/stellar";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [state, customers, ledger] = await Promise.all([
      readContract<Record<string, unknown>>("get_state"),
      readContract<Array<Record<string, unknown>>>("list_customers"),
      readContract<Array<Record<string, unknown>>>("get_ledger"),
    ]);

    const enrichedCustomers = customers.map((c) => {
      const id = Number(c.customer_id);
      return {
        customer_id: id,
        label: String(c.label),
        total_paid_stroops: String(c.total_paid),
        total_paid_xlm: stroopsToXlm(String(c.total_paid)),
        payment_count: Number(c.payment_count),
        active: Boolean(c.active),
        muxed_address: getMuxedDepositAddress(id),
      };
    });

    const enrichedLedger = [...ledger].reverse().map((e) => ({
      id: Number(e.id),
      kind: Number(e.kind),
      actor: String(e.actor),
      counterparty: String(e.counterparty),
      customer_id: Number(e.customer_id),
      amount_xlm: stroopsToXlm(String(e.amount)),
      operating_delta_xlm: stroopsToXlm(String(e.operating_delta)),
      yield_delta_xlm: stroopsToXlm(String(e.yield_delta)),
      tax_delta_xlm: stroopsToXlm(String(e.tax_delta)),
      reference: String(e.reference),
      timestamp: Number(e.timestamp),
    }));

    const policy = state.agent_policy as Record<string, unknown>;
    const splits = state.splits as Record<string, unknown>;

    return NextResponse.json({
      ok: true,
      network: "Stellar Testnet (Protocol 30)",
      contract_id: CONTRACT_ID,
      token_id: TOKEN_ID,
      contract_explorer_url: explorerContractUrl(CONTRACT_ID),
      addresses: ADDRESSES,
      state: {
        admin: String(state.admin),
        preset: Number(state.preset) === 1 ? "Agency" : "AiApp",
        frozen: Boolean(state.frozen),
        splits: {
          operating_bps: Number(splits.operating_bps),
          yield_bps: Number(splits.yield_bps),
          tax_bps: Number(splits.tax_bps),
        },
        balances_xlm: {
          operating: stroopsToXlm(String(state.operating_balance)),
          yield_reserve: stroopsToXlm(String(state.yield_balance)),
          tax_vault: stroopsToXlm(String(state.tax_balance)),
          total:
            stroopsToXlm(String(state.operating_balance)) +
            stroopsToXlm(String(state.yield_balance)) +
            stroopsToXlm(String(state.tax_balance)),
        },
        total_received_xlm: stroopsToXlm(String(state.total_received)),
        total_agent_spent_xlm: stroopsToXlm(String(state.total_agent_spent)),
        tx_count: Number(state.tx_count),
        agent_policy: {
          agent: String(policy.agent),
          per_tx_limit_xlm: stroopsToXlm(String(policy.per_tx_limit)),
          daily_limit_xlm: stroopsToXlm(String(policy.daily_limit)),
          spent_today_xlm: stroopsToXlm(String(policy.spent_today)),
          last_spend_day: Number(policy.last_spend_day),
        },
      },
      customers: enrichedCustomers,
      ledger: enrichedLedger,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
