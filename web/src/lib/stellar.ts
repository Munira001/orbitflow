import {
  Account,
  Address,
  Contract,
  Keypair,
  MuxedAccount,
  Networks,
  StrKey,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";

export const STELLAR_RPC_URL =
  process.env.STELLAR_RPC_URL || "https://soroban-testnet.stellar.org";
export const NETWORK_PASSPHRASE =
  process.env.STELLAR_NETWORK_PASSPHRASE || Networks.TESTNET;
export const CONTRACT_ID =
  process.env.NEXT_PUBLIC_CONTRACT_ID ||
  "CCYLKXZTIISWNRBT4YQMHBD7XRPC4MSID5VPX2RNUNZACQFNFV3QJCS6";
export const TOKEN_ID =
  process.env.NEXT_PUBLIC_TOKEN_ID ||
  "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

export const ADDRESSES = {
  admin:
    process.env.NEXT_PUBLIC_ADMIN_ADDRESS ||
    "GD2GI4XEI5VUTFDORA7HFKK6LDZ4M47QSPYVYMHRDMCZFXCMAKQOPRGT",
  agent:
    process.env.NEXT_PUBLIC_AGENT_ADDRESS ||
    "GCAKPMGI7FWWCDILRL4W44W3XDZ3IN2OVKM736SU72MFXAMFHBS57IHP",
  customer:
    process.env.NEXT_PUBLIC_CUSTOMER_ADDRESS ||
    "GC5UODJQSST5DEJXPSHFWIVZCGMJ6BYW5QI7OT7NQGYB73DV67GLTRDI",
  vendor:
    process.env.NEXT_PUBLIC_VENDOR_ADDRESS ||
    "GAQ2XUHUFPY5EDHBMKXELLLCB57TCEDKW5W5VC4ZWG3BV37N2IHEIFTN",
  rogue:
    process.env.NEXT_PUBLIC_ROGUE_ADDRESS ||
    "GDJLKY5LTVOUXVTFJYQURHTVX76WKBW64GRCEATADNSWW5T6TVLWVJZV",
};

export const STROOPS_PER_XLM = 10_000_000;

export function stroopsToXlm(stroops: string | number | bigint): number {
  return Number(BigInt(stroops)) / STROOPS_PER_XLM;
}

export function xlmToStroops(xlm: number): bigint {
  return BigInt(Math.round(xlm * STROOPS_PER_XLM));
}

export function explorerTxUrl(hash: string): string {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}

export function explorerContractUrl(id: string = CONTRACT_ID): string {
  return `https://stellar.expert/explorer/testnet/contract/${id}`;
}

/**
 * Verifies a transaction hash directly against Stellar Testnet Soroban RPC.
 * Checks BOTH on-chain SUCCESS status AND that the transaction invoked our
 * OrbitFlow Soroban treasury contract (`receive_payment`), preventing arbitrary
 * unrelated Testnet tx hashes from unlocking x402 endpoints.
 */
export async function verifyTestnetTransaction(
  txHash: string,
  expectedContractId: string = CONTRACT_ID
): Promise<{
  verified: boolean;
  status: string;
  ledger?: number;
  contractMatched?: boolean;
  method?: string;
}> {
  if (!/^[0-9a-fA-F]{64}$/.test(txHash.trim())) {
    return { verified: false, status: "INVALID_HASH_FORMAT" };
  }
  try {
    const server = new rpc.Server(STELLAR_RPC_URL);
    const tx = await server.getTransaction(txHash.trim());
    if (tx.status !== rpc.Api.GetTransactionStatus.SUCCESS) {
      return { verified: false, status: tx.status };
    }

    let contractMatched = false;
    let invokedMethod: string | undefined;

    try {
      const env = tx.envelopeXdr;
      const ops =
        env.type === "envelopeTypeTx"
          ? env.v1.tx.operations
          : env.type === "envelopeTypeTxFeeBump" &&
            env.feeBump.tx.innerTx.type === "envelopeTypeTx"
          ? env.feeBump.tx.innerTx.v1.tx.operations
          : [];

      for (const op of ops) {
        if (op.body.type === "invokeHostFunction") {
          const fn = op.body.invokeHostFunctionOp.hostFunction;
          if (fn.type === "hostFunctionTypeInvokeContract") {
            const args = fn.invokeContract;
            const addr = Address.fromScAddress(args.contractAddress).toString();
            const fnName = args.functionName.toString();
            if (addr === expectedContractId && fnName === "receive_payment") {
              contractMatched = true;
              invokedMethod = fnName;
              break;
            }
          }
        }
      }
    } catch {
      contractMatched = false;
    }

    if (!contractMatched) {
      return {
        verified: false,
        status: "CONTRACT_MISMATCH",
        ledger: tx.ledger,
        contractMatched: false,
      };
    }

    return {
      verified: true,
      status: "SUCCESS",
      ledger: tx.ledger,
      contractMatched: true,
      method: invokedMethod,
    };
  } catch {
    return { verified: false, status: "RPC_ERROR" };
  }
}

/**
 * Generates a real Protocol 30 ("Bell") CAP-84 Muxed Contract Address (W...)
 * encoding our Soroban Contract ID + 64-bit customer_id, eliminating memo errors.
 */
export function getMuxedDepositAddress(customerId: number): string {
  try {
    const rawContract = StrKey.decodeContract(CONTRACT_ID);
    const idBuf = Buffer.alloc(8);
    idBuf.writeBigUInt64BE(BigInt(customerId));
    return Address.muxedContract(Buffer.concat([rawContract, idBuf])).toString();
  } catch {
    try {
      const base = new Account(ADDRESSES.admin, "0");
      return new MuxedAccount(base, String(customerId)).accountId();
    } catch {
      return `${CONTRACT_ID.slice(0, 12)}...#${customerId}`;
    }
  }
}

const CONTRACT_ERRORS: Record<number, { code: string; message: string }> = {
  1: { code: "AlreadyInitialized", message: "Treasury contract is already initialized." },
  2: { code: "NotInitialized", message: "Treasury contract is not initialized." },
  3: { code: "InvalidSplitBps", message: "Split percentages must sum to exactly 100% (10,000 BPS)." },
  4: { code: "InvalidAmount", message: "Amount must be greater than zero." },
  5: {
    code: "VaultFrozen",
    message: "Blocked on-chain: Vault is frozen by emergency kill switch.",
  },
  6: {
    code: "UnauthorizedAgent",
    message: "Blocked on-chain: Caller is not the authorized AI agent.",
  },
  7: {
    code: "PayeeNotAllowed",
    message: "Blocked on-chain: Recipient address is not on the approved payee allowlist.",
  },
  8: {
    code: "PerTxLimitExceeded",
    message: "Blocked on-chain: Amount exceeds the Soroban per-transaction spending cap.",
  },
  9: {
    code: "DailyLimitExceeded",
    message: "Blocked on-chain: Amount exceeds the Soroban 24-hour daily spending cap.",
  },
  10: {
    code: "InsufficientOperatingBalance",
    message: "Blocked on-chain: Insufficient balance in the Operating Cash jar.",
  },
  11: {
    code: "InsufficientJarBalance",
    message: "Insufficient balance in the selected treasury jar.",
  },
  12: { code: "CustomerNotFound", message: "Customer muxed ID is not registered on-chain." },
  13: { code: "InvalidPolicy", message: "Daily cap must be greater than or equal to per-tx cap." },
};

export function parseContractError(raw: string): {
  code: string;
  message: string;
  errorNumber?: number;
} {
  const match = raw.match(/Error\(Contract,\s*#(\d+)\)/);
  if (match) {
    const num = Number(match[1]);
    const info = CONTRACT_ERRORS[num];
    if (info) {
      return { ...info, errorNumber: num };
    }
    return { code: `ContractError#${num}`, message: raw, errorNumber: num };
  }
  return { code: "SimulationError", message: raw };
}

function getRpcServer(): rpc.Server {
  return new rpc.Server(STELLAR_RPC_URL);
}

function getSignerKeypair(role: "admin" | "agent" | "customer"): Keypair {
  const envMap = {
    admin: process.env.ORBIT_ADMIN_SECRET,
    agent: process.env.ORBIT_AGENT_SECRET,
    customer: process.env.ORBIT_CUSTOMER_SECRET,
  };
  const secret = envMap[role];
  if (!secret) {
    throw new Error(`Missing ORBIT_${role.toUpperCase()}_SECRET in web/.env.local`);
  }
  return Keypair.fromSecret(secret.trim());
}

/**
 * Recursively converts BigInt values into strings for clean JSON serialization.
 */
function serializeBigInts<T>(value: T): T {
  if (typeof value === "bigint") {
    return value.toString() as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map(serializeBigInts) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = serializeBigInts(v);
    }
    return out as T;
  }
  return value;
}

export async function readContract<T = unknown>(
  method: string,
  args: xdr.ScVal[] = []
): Promise<T> {
  const server = getRpcServer();
  const sourceAccount = await server.getAccount(ADDRESSES.admin);
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(sourceAccount, {
    fee: "100",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(sim.error);
  }
  if (!sim.result?.retval) {
    throw new Error(`Empty simulation return value for ${method}`);
  }
  return serializeBigInts(scValToNative(sim.result.retval)) as T;
}

export async function invokeContract(
  role: "admin" | "agent" | "customer",
  method: string,
  args: xdr.ScVal[] = []
): Promise<{ hash: string; explorerUrl: string; result: unknown }> {
  const server = getRpcServer();
  const signer = getSignerKeypair(role);
  const sourceAccount = await server.getAccount(signer.publicKey());
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(sourceAccount, {
    fee: "10000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(sim.error);
  }

  const prepared = rpc.assembleTransaction(tx, sim).build();
  prepared.sign(signer);

  const sent = await server.sendTransaction(prepared);
  if (sent.status === "ERROR") {
    throw new Error(`Transaction rejected: ${JSON.stringify(sent.errorResult)}`);
  }

  // Poll until Stellar Testnet finality (typically 3-6 seconds)
  let status = await server.getTransaction(sent.hash);
  let attempts = 0;
  while (status.status === rpc.Api.GetTransactionStatus.NOT_FOUND && attempts < 25) {
    await new Promise((r) => setTimeout(r, 1000));
    status = await server.getTransaction(sent.hash);
    attempts++;
  }

  if (status.status !== rpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`Transaction failed with status: ${status.status}`);
  }

  const result = status.returnValue
    ? serializeBigInts(scValToNative(status.returnValue))
    : null;

  return {
    hash: sent.hash,
    explorerUrl: explorerTxUrl(sent.hash),
    result,
  };
}

/**
 * Builds and simulates an unsigned Soroban contract call for a connected
 * browser wallet (Varial / Albedo / xBull / Hana / etc.) to sign client-side.
 */
export async function prepareUnsignedContractTx(
  sourceAddress: string,
  method: string,
  args: xdr.ScVal[] = []
): Promise<{ xdr: string; networkPassphrase: string }> {
  const server = getRpcServer();
  const sourceAccount = await server.getAccount(sourceAddress);
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(sourceAccount, {
    fee: "10000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(180)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(sim.error);
  }

  const prepared = rpc.assembleTransaction(tx, sim).build();
  return {
    xdr: prepared.toXDR(),
    networkPassphrase: NETWORK_PASSPHRASE,
  };
}

/**
 * Submits a client-signed Soroban transaction XDR to Stellar Testnet RPC
 * and polls until finality.
 */
export async function submitSignedContractTx(
  signedXdr: string
): Promise<{ hash: string; explorerUrl: string; result: unknown }> {
  const server = getRpcServer();
  const parsed = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);
  const sent = await server.sendTransaction(parsed);
  if (sent.status === "ERROR") {
    throw new Error(`Transaction rejected: ${JSON.stringify(sent.errorResult)}`);
  }

  let status = await server.getTransaction(sent.hash);
  let attempts = 0;
  while (status.status === rpc.Api.GetTransactionStatus.NOT_FOUND && attempts < 25) {
    await new Promise((r) => setTimeout(r, 1000));
    status = await server.getTransaction(sent.hash);
    attempts++;
  }

  if (status.status !== rpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`Transaction failed with status: ${status.status}`);
  }

  const result = status.returnValue
    ? serializeBigInts(scValToNative(status.returnValue))
    : null;

  return {
    hash: sent.hash,
    explorerUrl: explorerTxUrl(sent.hash),
    result,
  };
}

export const sc = {
  addr: (a: string) => new Address(a).toScVal(),
  u64: (n: number | bigint) => nativeToScVal(BigInt(n), { type: "u64" }),
  u32: (n: number) => nativeToScVal(n, { type: "u32" }),
  i128: (n: bigint) => nativeToScVal(n, { type: "i128" }),
  str: (s: string) => nativeToScVal(s, { type: "string" }),
  bool: (b: boolean) => nativeToScVal(b, { type: "bool" }),
};
