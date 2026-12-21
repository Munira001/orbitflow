export interface TreasuryResponse {
  ok: boolean;
  network: string;
  contract_id: string;
  token_id: string;
  contract_explorer_url: string;
  addresses: {
    admin: string;
    agent: string;
    customer: string;
    vendor: string;
    rogue: string;
  };
  state: {
    admin: string;
    preset: "AiApp" | "Agency";
    frozen: boolean;
    splits: {
      operating_bps: number;
      yield_bps: number;
      tax_bps: number;
    };
    balances_xlm: {
      operating: number;
      yield_reserve: number;
      tax_vault: number;
      total: number;
    };
    total_received_xlm: number;
    total_agent_spent_xlm: number;
    tx_count: number;
    agent_policy: {
      agent: string;
      per_tx_limit_xlm: number;
      daily_limit_xlm: number;
      spent_today_xlm: number;
      last_spend_day: number;
    };
  };
  customers: Array<{
    customer_id: number;
    label: string;
    total_paid_stroops: string;
    total_paid_xlm: number;
    payment_count: number;
    active: boolean;
    muxed_address: string;
  }>;
  ledger: Array<{
    id: number;
    kind: number;
    actor: string;
    counterparty: string;
    customer_id: number;
    amount_xlm: number;
    operating_delta_xlm: number;
    yield_delta_xlm: number;
    tax_delta_xlm: number;
    reference: string;
    timestamp: number;
  }>;
  error?: string;
}

export interface ActivityProof {
  id: string;
  title: string;
  status: "SETTLED" | "BLOCKED";
  detail: string;
  hash?: string;
  explorerUrl?: string;
  timestamp: string;
}
