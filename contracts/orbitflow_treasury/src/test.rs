#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger},
    token::{Client as TokenClient, StellarAssetClient},
    Address, Env, String,
};

fn setup_env() -> (
    Env,
    OrbitFlowTreasuryClient<'static>,
    TokenClient<'static>,
    Address,
    Address,
    Address,
    Address,
) {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().with_mut(|li| {
        li.timestamp = 1_766_300_000;
    });

    let admin = Address::generate(&env);
    let agent = Address::generate(&env);
    let payer = Address::generate(&env);
    let payee = Address::generate(&env);

    let token_admin = Address::generate(&env);
    let sac = env.register_stellar_asset_contract_v2(token_admin);
    let token_addr = sac.address();
    let token_admin_client = StellarAssetClient::new(&env, &token_addr);
    let token_client = TokenClient::new(&env, &token_addr);

    // Mint 10,000 units (with 7 decimals = 100_000_000_000 stroops) to payer
    token_admin_client.mint(&payer, &100_000_000_000);

    let contract_id = env.register(OrbitFlowTreasury, ());
    let client = OrbitFlowTreasuryClient::new(&env, &contract_id);

    // 70% Operating, 20% Yield, 10% Tax; per-tx limit 50 XLM, daily limit 120 XLM
    client.initialize(
        &admin,
        &token_addr,
        &agent,
        &PresetMode::AiApp,
        &7_000,
        &2_000,
        &1_000,
        &500_000_000,
        &1_200_000_000,
    );

    (env, client, token_client, admin, agent, payer, payee)
}

#[test]
fn test_receive_payment_and_auto_split() {
    let (env, client, token_client, _admin, _agent, payer, _payee) = setup_env();

    client.register_customer(&1001, &String::from_str(&env, "x402 Inference API"));
    let state = client.receive_payment(
        &payer,
        &1001,
        &1_000_000_000, // 100 XLM
        &String::from_str(&env, "x402:req_001"),
    );

    assert_eq!(state.operating_balance, 700_000_000);
    assert_eq!(state.yield_balance, 200_000_000);
    assert_eq!(state.tax_balance, 100_000_000);
    assert_eq!(state.total_received, 1_000_000_000);
    assert_eq!(token_client.balance(&client.address), 1_000_000_000);

    let cust = client.get_customer(&1001);
    assert_eq!(cust.total_paid, 1_000_000_000);
    assert_eq!(cust.payment_count, 1);
    assert_eq!(client.get_ledger().len(), 1);
}

#[test]
fn test_agent_spend_guardrails_enforced_on_chain() {
    let (env, client, token_client, _admin, agent, payer, payee) = setup_env();

    client.register_customer(&1001, &String::from_str(&env, "Enterprise Client"));
    client.receive_payment(
        &payer,
        &1001,
        &2_000_000_000, // 200 XLM -> 140 XLM Operating
        &String::from_str(&env, "inv:001"),
    );

    // 1. Unapproved payee blocked
    let err = client.try_agent_spend(
        &agent,
        &payee,
        &100_000_000,
        &String::from_str(&env, "unapproved"),
    );
    assert_eq!(err, Err(Ok(OrbitError::PayeeNotAllowed)));

    // 2. Allow payee -> valid spend succeeds
    client.allow_payee(&payee, &true);
    let state = client.agent_spend(
        &agent,
        &payee,
        &400_000_000, // 40 XLM (under 50 per-tx cap)
        &String::from_str(&env, "x402:market-feed"),
    );
    assert_eq!(state.operating_balance, 1_000_000_000);
    assert_eq!(state.agent_policy.spent_today, 400_000_000);
    assert_eq!(token_client.balance(&payee), 400_000_000);

    // 3. Per-tx cap exceeded (> 50 XLM) blocked on-chain
    let err = client.try_agent_spend(
        &agent,
        &payee,
        &600_000_000,
        &String::from_str(&env, "rogue-overspend"),
    );
    assert_eq!(err, Err(Ok(OrbitError::PerTxLimitExceeded)));

    // 4. Daily cap exceeded (40 + 50 + 40 = 130 > 120 XLM) blocked on-chain
    client.agent_spend(&agent, &payee, &500_000_000, &String::from_str(&env, "ok-2"));
    let err = client.try_agent_spend(
        &agent,
        &payee,
        &400_000_000,
        &String::from_str(&env, "over-daily"),
    );
    assert_eq!(err, Err(Ok(OrbitError::DailyLimitExceeded)));

    // 5. Next day resets daily cap
    env.ledger().with_mut(|li| {
        li.timestamp += SECONDS_PER_DAY + 10;
    });
    let state = client.agent_spend(
        &agent,
        &payee,
        &100_000_000,
        &String::from_str(&env, "day-2-spend"),
    );
    assert_eq!(state.agent_policy.spent_today, 100_000_000);

    // 6. Emergency Freeze blocks all agent spending immediately
    client.set_frozen(&true);
    let err = client.try_agent_spend(
        &agent,
        &payee,
        &10_000_000,
        &String::from_str(&env, "during-freeze"),
    );
    assert_eq!(err, Err(Ok(OrbitError::VaultFrozen)));
}

#[test]
fn test_update_splits_and_withdraw_jar() {
    let (env, client, token_client, _admin, _agent, payer, payee) = setup_env();

    client.update_split_rules(&PresetMode::Agency, &6_000, &2_500, &1_500);
    client.register_customer(&2002, &String::from_str(&env, "Retainer #42"));
    client.receive_payment(
        &payer,
        &2002,
        &1_000_000_000,
        &String::from_str(&env, "retainer-dec"),
    );

    let state = client.get_state();
    assert_eq!(state.preset, PresetMode::Agency);
    assert_eq!(state.operating_balance, 600_000_000);
    assert_eq!(state.yield_balance, 250_000_000);
    assert_eq!(state.tax_balance, 150_000_000);

    let after = client.withdraw_jar(
        &JarKind::YieldReserve,
        &payee,
        &200_000_000,
        &String::from_str(&env, "sweep-to-yield"),
    );
    assert_eq!(after.yield_balance, 50_000_000);
    assert_eq!(token_client.balance(&payee), 200_000_000);
}
