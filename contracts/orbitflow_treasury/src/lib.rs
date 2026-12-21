#![no_std]

use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, token, Address, Env, String,
    Vec,
};

const BPS_DENOMINATOR: i128 = 10_000;
const SECONDS_PER_DAY: u64 = 86_400;
const MAX_LEDGER_ENTRIES: u32 = 100;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum OrbitError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    InvalidSplitBps = 3,
    InvalidAmount = 4,
    VaultFrozen = 5,
    UnauthorizedAgent = 6,
    PayeeNotAllowed = 7,
    PerTxLimitExceeded = 8,
    DailyLimitExceeded = 9,
    InsufficientOperatingBalance = 10,
    InsufficientJarBalance = 11,
    CustomerNotFound = 12,
    InvalidPolicy = 13,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum PresetMode {
    AiApp = 0,
    Agency = 1,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum JarKind {
    Operating = 0,
    YieldReserve = 1,
    TaxVault = 2,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum EntryKind {
    CustomerDeposit = 0,
    AgentSpend = 1,
    JarWithdrawal = 2,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SplitRules {
    pub operating_bps: u32,
    pub yield_bps: u32,
    pub tax_bps: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct AgentPolicy {
    pub agent: Address,
    pub per_tx_limit: i128,
    pub daily_limit: i128,
    pub spent_today: i128,
    pub last_spend_day: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct TreasuryState {
    pub admin: Address,
    pub token: Address,
    pub preset: PresetMode,
    pub frozen: bool,
    pub splits: SplitRules,
    pub operating_balance: i128,
    pub yield_balance: i128,
    pub tax_balance: i128,
    pub total_received: i128,
    pub total_agent_spent: i128,
    pub agent_policy: AgentPolicy,
    pub tx_count: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CustomerAccount {
    pub customer_id: u64,
    pub label: String,
    pub total_paid: i128,
    pub payment_count: u32,
    pub active: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct LedgerEntry {
    pub id: u64,
    pub kind: EntryKind,
    pub actor: Address,
    pub counterparty: Address,
    pub customer_id: u64,
    pub amount: i128,
    pub operating_delta: i128,
    pub yield_delta: i128,
    pub tax_delta: i128,
    pub reference: String,
    pub timestamp: u64,
}

#[contracttype]
#[derive(Clone)]
enum DataKey {
    State,
    Customer(u64),
    CustomerIds,
    AllowedPayee(Address),
    Ledger,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PaymentReceivedEvent {
    #[topic]
    pub customer_id: u64,
    pub payer: Address,
    pub amount: i128,
    pub operating_share: i128,
    pub yield_share: i128,
    pub tax_share: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct AgentSpendEvent {
    #[topic]
    pub agent: Address,
    #[topic]
    pub payee: Address,
    pub amount: i128,
    pub spent_today: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct VaultFreezeEvent {
    pub frozen: bool,
}

#[contract]
pub struct OrbitFlowTreasury;

fn validate_splits(splits: &SplitRules) -> Result<(), OrbitError> {
    let total = (splits.operating_bps as u64)
        + (splits.yield_bps as u64)
        + (splits.tax_bps as u64);
    if total != BPS_DENOMINATOR as u64 {
        return Err(OrbitError::InvalidSplitBps);
    }
    Ok(())
}

fn load_state(env: &Env) -> Result<TreasuryState, OrbitError> {
    env.storage()
        .instance()
        .get(&DataKey::State)
        .ok_or(OrbitError::NotInitialized)
}

fn save_state(env: &Env, state: &TreasuryState) {
    env.storage().instance().set(&DataKey::State, state);
}

fn append_ledger(env: &Env, entry: LedgerEntry) {
    let mut entries: Vec<LedgerEntry> = env
        .storage()
        .persistent()
        .get(&DataKey::Ledger)
        .unwrap_or_else(|| Vec::new(env));
    if entries.len() >= MAX_LEDGER_ENTRIES {
        entries.remove(0);
    }
    entries.push_back(entry);
    env.storage().persistent().set(&DataKey::Ledger, &entries);
}

#[contractimpl]
impl OrbitFlowTreasury {
    /// Initialize the OrbitFlow smart treasury on Stellar Protocol 30.
    pub fn initialize(
        env: Env,
        admin: Address,
        token: Address,
        agent: Address,
        preset: PresetMode,
        operating_bps: u32,
        yield_bps: u32,
        tax_bps: u32,
        per_tx_limit: i128,
        daily_limit: i128,
    ) -> Result<TreasuryState, OrbitError> {
        if env.storage().instance().has(&DataKey::State) {
            return Err(OrbitError::AlreadyInitialized);
        }
        admin.require_auth();

        let splits = SplitRules {
            operating_bps,
            yield_bps,
            tax_bps,
        };
        validate_splits(&splits)?;

        if per_tx_limit <= 0 || daily_limit < per_tx_limit {
            return Err(OrbitError::InvalidPolicy);
        }

        let current_day = env.ledger().timestamp() / SECONDS_PER_DAY;
        let state = TreasuryState {
            admin,
            token,
            preset,
            frozen: false,
            splits,
            operating_balance: 0,
            yield_balance: 0,
            tax_balance: 0,
            total_received: 0,
            total_agent_spent: 0,
            agent_policy: AgentPolicy {
                agent,
                per_tx_limit,
                daily_limit,
                spent_today: 0,
                last_spend_day: current_day,
            },
            tx_count: 0,
        };

        save_state(&env, &state);
        Ok(state)
    }

    /// Register a customer or x402 API endpoint with a deterministic Protocol 30 muxed customer_id.
    pub fn register_customer(
        env: Env,
        customer_id: u64,
        label: String,
    ) -> Result<CustomerAccount, OrbitError> {
        let state = load_state(&env)?;
        state.admin.require_auth();

        let key = DataKey::Customer(customer_id);
        let existing: Option<CustomerAccount> = env.storage().persistent().get(&key);
        let account = match existing {
            Some(mut acc) => {
                acc.label = label;
                acc.active = true;
                acc
            }
            None => {
                let mut ids: Vec<u64> = env
                    .storage()
                    .persistent()
                    .get(&DataKey::CustomerIds)
                    .unwrap_or_else(|| Vec::new(&env));
                ids.push_back(customer_id);
                env.storage().persistent().set(&DataKey::CustomerIds, &ids);
                CustomerAccount {
                    customer_id,
                    label,
                    total_paid: 0,
                    payment_count: 0,
                    active: true,
                }
            }
        };

        env.storage().persistent().set(&key, &account);
        Ok(account)
    }

    /// Receive an incoming customer or x402 payment attributed to a Protocol 30 muxed customer_id
    /// and automatically split it on-chain into Operating, Yield Reserve, and Tax Vault jars.
    pub fn receive_payment(
        env: Env,
        payer: Address,
        customer_id: u64,
        amount: i128,
        reference: String,
    ) -> Result<TreasuryState, OrbitError> {
        if amount <= 0 {
            return Err(OrbitError::InvalidAmount);
        }
        payer.require_auth();

        let mut state = load_state(&env)?;
        let cust_key = DataKey::Customer(customer_id);
        let mut customer: CustomerAccount = env
            .storage()
            .persistent()
            .get(&cust_key)
            .ok_or(OrbitError::CustomerNotFound)?;

        let contract_addr = env.current_contract_address();
        let token_client = token::Client::new(&env, &state.token);
        token_client.transfer(&payer, &contract_addr, &amount);

        // Compute deterministic basis-point shares; assign rounding dust to Operating jar.
        let yield_share = (amount * (state.splits.yield_bps as i128)) / BPS_DENOMINATOR;
        let tax_share = (amount * (state.splits.tax_bps as i128)) / BPS_DENOMINATOR;
        let operating_share = amount - yield_share - tax_share;

        state.operating_balance += operating_share;
        state.yield_balance += yield_share;
        state.tax_balance += tax_share;
        state.total_received += amount;
        state.tx_count += 1;

        customer.total_paid += amount;
        customer.payment_count += 1;
        env.storage().persistent().set(&cust_key, &customer);

        append_ledger(
            &env,
            LedgerEntry {
                id: state.tx_count,
                kind: EntryKind::CustomerDeposit,
                actor: payer.clone(),
                counterparty: contract_addr,
                customer_id,
                amount,
                operating_delta: operating_share,
                yield_delta: yield_share,
                tax_delta: tax_share,
                reference,
                timestamp: env.ledger().timestamp(),
            },
        );

        save_state(&env, &state);
        PaymentReceivedEvent {
            customer_id,
            payer,
            amount,
            operating_share,
            yield_share,
            tax_share,
        }
        .publish(&env);

        Ok(state)
    }

    /// Update the 3-jar basis-point split rules (must sum to 10,000 BPS) and active preset.
    pub fn update_split_rules(
        env: Env,
        preset: PresetMode,
        operating_bps: u32,
        yield_bps: u32,
        tax_bps: u32,
    ) -> Result<TreasuryState, OrbitError> {
        let mut state = load_state(&env)?;
        state.admin.require_auth();

        let splits = SplitRules {
            operating_bps,
            yield_bps,
            tax_bps,
        };
        validate_splits(&splits)?;

        state.preset = preset;
        state.splits = splits;
        save_state(&env, &state);
        Ok(state)
    }

    /// Configure the AI agent address and on-chain spending caps.
    pub fn set_agent_policy(
        env: Env,
        agent: Address,
        per_tx_limit: i128,
        daily_limit: i128,
    ) -> Result<TreasuryState, OrbitError> {
        let mut state = load_state(&env)?;
        state.admin.require_auth();

        if per_tx_limit <= 0 || daily_limit < per_tx_limit {
            return Err(OrbitError::InvalidPolicy);
        }

        state.agent_policy.agent = agent;
        state.agent_policy.per_tx_limit = per_tx_limit;
        state.agent_policy.daily_limit = daily_limit;
        save_state(&env, &state);
        Ok(state)
    }

    /// Allowlist or revoke an external x402 API / vendor payee address for autonomous agent spends.
    pub fn allow_payee(env: Env, payee: Address, allowed: bool) -> Result<(), OrbitError> {
        let state = load_state(&env)?;
        state.admin.require_auth();

        let key = DataKey::AllowedPayee(payee);
        if allowed {
            env.storage().persistent().set(&key, &true);
        } else {
            env.storage().persistent().remove(&key);
        }
        Ok(())
    }

    /// Emergency 1-click kill switch that immediately halts all autonomous agent spending.
    pub fn set_frozen(env: Env, frozen: bool) -> Result<TreasuryState, OrbitError> {
        let mut state = load_state(&env)?;
        state.admin.require_auth();

        state.frozen = frozen;
        save_state(&env, &state);
        VaultFreezeEvent { frozen }.publish(&env);
        Ok(state)
    }

    /// Execute an autonomous AI agent payment out of the Operating jar.
    /// Enforces freeze status, agent identity, payee allowlist, per-tx cap, daily cap, and balance on-chain.
    pub fn agent_spend(
        env: Env,
        agent: Address,
        payee: Address,
        amount: i128,
        reference: String,
    ) -> Result<TreasuryState, OrbitError> {
        if amount <= 0 {
            return Err(OrbitError::InvalidAmount);
        }
        agent.require_auth();

        let mut state = load_state(&env)?;
        if state.frozen {
            return Err(OrbitError::VaultFrozen);
        }
        if agent != state.agent_policy.agent {
            return Err(OrbitError::UnauthorizedAgent);
        }
        let payee_allowed: bool = env
            .storage()
            .persistent()
            .get(&DataKey::AllowedPayee(payee.clone()))
            .unwrap_or(false);
        if !payee_allowed {
            return Err(OrbitError::PayeeNotAllowed);
        }
        if amount > state.agent_policy.per_tx_limit {
            return Err(OrbitError::PerTxLimitExceeded);
        }

        let current_day = env.ledger().timestamp() / SECONDS_PER_DAY;
        if current_day > state.agent_policy.last_spend_day {
            state.agent_policy.spent_today = 0;
            state.agent_policy.last_spend_day = current_day;
        }
        if state.agent_policy.spent_today + amount > state.agent_policy.daily_limit {
            return Err(OrbitError::DailyLimitExceeded);
        }
        if amount > state.operating_balance {
            return Err(OrbitError::InsufficientOperatingBalance);
        }

        let contract_addr = env.current_contract_address();
        let token_client = token::Client::new(&env, &state.token);
        token_client.transfer(&contract_addr, &payee, &amount);

        state.operating_balance -= amount;
        state.total_agent_spent += amount;
        state.agent_policy.spent_today += amount;
        state.tx_count += 1;

        append_ledger(
            &env,
            LedgerEntry {
                id: state.tx_count,
                kind: EntryKind::AgentSpend,
                actor: agent.clone(),
                counterparty: payee.clone(),
                customer_id: 0,
                amount,
                operating_delta: -amount,
                yield_delta: 0,
                tax_delta: 0,
                reference,
                timestamp: env.ledger().timestamp(),
            },
        );

        save_state(&env, &state);
        AgentSpendEvent {
            agent,
            payee,
            amount,
            spent_today: state.agent_policy.spent_today,
        }
        .publish(&env);

        Ok(state)
    }

    /// Admin-only sweep or withdrawal from a specific treasury jar.
    pub fn withdraw_jar(
        env: Env,
        jar: JarKind,
        recipient: Address,
        amount: i128,
        reference: String,
    ) -> Result<TreasuryState, OrbitError> {
        if amount <= 0 {
            return Err(OrbitError::InvalidAmount);
        }
        let mut state = load_state(&env)?;
        state.admin.require_auth();

        let (op_d, y_d, t_d) = match jar {
            JarKind::Operating => {
                if amount > state.operating_balance {
                    return Err(OrbitError::InsufficientJarBalance);
                }
                state.operating_balance -= amount;
                (-amount, 0, 0)
            }
            JarKind::YieldReserve => {
                if amount > state.yield_balance {
                    return Err(OrbitError::InsufficientJarBalance);
                }
                state.yield_balance -= amount;
                (0, -amount, 0)
            }
            JarKind::TaxVault => {
                if amount > state.tax_balance {
                    return Err(OrbitError::InsufficientJarBalance);
                }
                state.tax_balance -= amount;
                (0, 0, -amount)
            }
        };

        let contract_addr = env.current_contract_address();
        let token_client = token::Client::new(&env, &state.token);
        token_client.transfer(&contract_addr, &recipient, &amount);

        state.tx_count += 1;
        append_ledger(
            &env,
            LedgerEntry {
                id: state.tx_count,
                kind: EntryKind::JarWithdrawal,
                actor: state.admin.clone(),
                counterparty: recipient,
                customer_id: 0,
                amount,
                operating_delta: op_d,
                yield_delta: y_d,
                tax_delta: t_d,
                reference,
                timestamp: env.ledger().timestamp(),
            },
        );

        save_state(&env, &state);
        Ok(state)
    }

    // ---- Read-only queries ----

    pub fn get_state(env: Env) -> Result<TreasuryState, OrbitError> {
        load_state(&env)
    }

    pub fn get_customer(env: Env, customer_id: u64) -> Result<CustomerAccount, OrbitError> {
        env.storage()
            .persistent()
            .get(&DataKey::Customer(customer_id))
            .ok_or(OrbitError::CustomerNotFound)
    }

    pub fn list_customers(env: Env) -> Vec<CustomerAccount> {
        let ids: Vec<u64> = env
            .storage()
            .persistent()
            .get(&DataKey::CustomerIds)
            .unwrap_or_else(|| Vec::new(&env));
        let mut out = Vec::new(&env);
        for id in ids.iter() {
            if let Some(acc) = env
                .storage()
                .persistent()
                .get::<DataKey, CustomerAccount>(&DataKey::Customer(id))
            {
                out.push_back(acc);
            }
        }
        out
    }

    pub fn is_payee_allowed(env: Env, payee: Address) -> bool {
        env.storage()
            .persistent()
            .get(&DataKey::AllowedPayee(payee))
            .unwrap_or(false)
    }

    pub fn get_ledger(env: Env) -> Vec<LedgerEntry> {
        env.storage()
            .persistent()
            .get(&DataKey::Ledger)
            .unwrap_or_else(|| Vec::new(&env))
    }
}

#[cfg(test)]
mod test;
