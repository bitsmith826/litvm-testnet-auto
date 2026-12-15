export const CONFIG = {
  // LitVM LiteForge Testnet Parameters
  NETWORK_NAME: "LitVM LiteForge Testnet",
  CHAIN_ID: 4441,
  RPC_URL: "https://rpc.testnet.liteforge.zeeve.net/",
  EXPLORER_URL: "https://explorer.testnet.liteforge.zeeve.net",
  CURRENCY_SYMBOL: "zkLTC",

  // Smart Contracts
  CONTRACTS: {
    // 1. OnChainGM LitVM Badge
    BADGE_LITVM: "0x29307F6e3a6fa83fb61B5b90a1aD00eC6EAa8f6b",
    BADGE_PRICE_WEI: "330000000000000", // 0.00033 zkLTC

    // 2. OnChainGM Daily GM Checkin (GMCards)
    GM_CARDS: "0xA0692f67ffcEd633f9c5CfAefd83FC4F21973D01",

    // 3. The Silver Void (Burn & Ritual Rank)
    SILVER_VOID_RITUAL: "0x0AD3f776C45FF457d2d8e211A3174A4Db201b656",
    SILVER_VOID_BURN_WEI: "100000000000000", // 0.0001 zkLTC

    // 4. DrunkenCats (Daily Check-in NFT)
    DRUNKEN_CATS_CHECKIN: "0x6004A98E4295A7566Fd46083Efa9e648337677F3",

    // 5. WzkLTC (Wrapped zkLTC - DeFi DEX Native Asset)
    WZKLTC_CONTRACT: "0x9bFada6C2BDbA88129da349BF7568C76a750C495",
    WRAP_AMOUNT_WEI: "100000000000000", // 0.0001 zkLTC

    // 6. ZNS Connect Identity Pass (Arkada Quest)
    ZNS_PASS: "0x5f2a4e81536A29814ef96602Bb5D3875C931AdF0",
    ZNS_PASS_PRICE_WEI: "2000000000000000", // 0.002 zkLTC
  },

  // Execution Settings
  SETTINGS: {
    MAX_RETRIES: 3,
    RETRY_DELAY_MS: 3000,
    DELAY_BETWEEN_TX_MS: 3000,      // Jeda antar-transaksi di wallet yang sama
    DELAY_BETWEEN_WALLETS_MS: 4000, // Jeda antar-wallet
    MIN_BALANCE_BADGE_ZKLTC: 0.00035, // Min saldo untuk mint badge (termasuk gas)
    MIN_BALANCE_DEPLOY_ZKLTC: 0.00005, // Min saldo untuk deploy contract
    FAUCET_URL: "https://testnet.litvm.com/",
  }
};
