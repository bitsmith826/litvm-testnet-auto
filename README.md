# ⚡ LitVM LiteForge Testnet Auto Bot (Ultimate Edition)

Sistem otomasi multi-wallet berbasis Node.js untuk mengeksekusi semua misi dan dApp on-chain di **LitVM LiteForge Testnet (Chain ID 4441)**.

---

## 🚀 Fitur & Misi yang Dijalankan (7 Tasks On-Chain)
1. **OnChainGM LitVM Badge Minting:** Mint badge commemorative LitVM Testnet (`0x2930...8f6b`).
2. **OnChainGM Daily GM:** Interaksi daily greeting soulbound card (`0xA069...3D01`).
3. **Smart Contract Auto-Deploy:** Otomatis compile & deploy smart contract token ERC-20 sendiri ke LitVM testnet.
4. **Ecosystem Token Booster:** Self-transfer token pada kontrak yang dideploy untuk meningkatkan on-chain activity.
5. **The Silver Void (Burn & Ritual Rank):** Burn 0.0001 zkLTC ke Ritual Contract (`0x0AD3...b656`) untuk unlock on-chain rank & NFT eligibility.
6. **DrunkenCats Daily Check-In NFT:** Mint Check-In NFT (`DCKC`) gratis di DrunkenCats DEX (`0x6004...77F3`).
7. **Wrap zkLTC (DeFi / DEX Asset):** Deposit 0.0001 zkLTC ke kontrak Wrapped zkLTC (`0x9bFa...C495`).

---

## 📋 Parameter Jaringan LitVM
- **Network Name:** LitVM LiteForge Testnet
- **Chain ID:** `4441`
- **RPC URL:** `https://rpc.testnet.liteforge.zeeve.net/`
- **Currency Symbol:** `zkLTC`
- **Block Explorer:** `https://explorer.testnet.liteforge.zeeve.net`

---

## 🛠️ Cara Menjalankan
```bash
# 1. Clone repository & install dependencies
git clone https://github.com/bitsmith826/litvm-testnet-auto.git
cd litvm-testnet-auto
npm install

# 2. Salin pkey.example.txt menjadi pkey.txt dan isi private key / mnemonic (1 baris per wallet)
cp pkey.example.txt pkey.txt

# 3. Menjalankan bot untuk semua wallet di pkey.txt:
npm start

# (Opsional) Mendistribusikan gas dari Wallet 1 jika ada wallet baru:
npm run distribute
```
