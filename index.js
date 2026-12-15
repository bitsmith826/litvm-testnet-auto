import fs from "fs";
import path from "path";
import chalk from "chalk";
import { CONFIG } from "./config.js";
import { parseAccount, getBalanceZkLTC, sleep } from "./src/web3Helper.js";
import {
  mintLitVMBadge,
  claimDailyGM,
  deploySmartContract,
  interactEcosystem,
  burnSilverVoid,
  checkInDrunkenCats,
  wrapZkLTC,
  mintZNSPass,
} from "./src/tasks.js";
import {
  printBanner,
  printWalletHeader,
  logStep,
  logSuccess,
  logSkip,
  logError,
  logSummary,
  getTime,
} from "./src/logger.js";

const PKEY_FILE = path.resolve("./pkey.txt");
const TOTAL_STEPS = 8;

async function safeRefreshBalance(address, fallback) {
  try {
    return await getBalanceZkLTC(address);
  } catch {
    return fallback;
  }
}

async function main() {
  printBanner();

  if (!fs.existsSync(PKEY_FILE)) {
    console.log(chalk.yellow("📝 File pkey.txt belum ditemukan. Membuat template dari pkey.example.txt..."));
    const template = fs.existsSync(path.resolve("./pkey.example.txt"))
      ? fs.readFileSync(path.resolve("./pkey.example.txt"), "utf8")
      : "# Masukkan private key (0x...) atau 12/24 kata mnemonic phrase, 1 baris per wallet\n";
    fs.writeFileSync(PKEY_FILE, template, "utf8");
    console.log(chalk.red("⛔ Silakan isi private key kamu di file pkey.txt lalu jalankan kembali!"));
    process.exit(1);
  }

  const rawLines = fs.readFileSync(PKEY_FILE, "utf8").split(/\r?\n/);
  const keys = rawLines
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  if (keys.length === 0) {
    console.log(chalk.red("⛔ File pkey.txt kosong!"));
    process.exit(1);
  }

  console.log(
    `${getTime()} ${chalk.cyan("ℹ")} Memulai eksekusi ${TOTAL_STEPS} Mission untuk ${chalk.bold.yellow(keys.length)} wallet di ${chalk.gray("pkey.txt")}\n`
  );

  const summaryResults = [];

  for (let i = 0; i < keys.length; i++) {
    const keyOrPhrase = keys[i];
    let wallet;

    try {
      wallet = parseAccount(keyOrPhrase);
    } catch (err) {
      logError(`Baris ${i + 1} tidak valid sebagai Private Key / Mnemonic. Dilewati.`);
      continue;
    }

    let balanceInfo;
    try {
      balanceInfo = await getBalanceZkLTC(wallet.address);
    } catch (err) {
      logError(`Gagal mengambil saldo wallet ${i + 1}: ${err.message}`);
      continue;
    }
    printWalletHeader(i + 1, keys.length, wallet.address, balanceInfo.formatted, CONFIG.CURRENCY_SYMBOL);

    if (balanceInfo.wei === 0n) {
      logSkip(`Saldo 0 ${CONFIG.CURRENCY_SYMBOL}. Skip wallet.`);
      summaryResults.push({
        address: wallet.address,
        balance: balanceInfo.formatted,
        badgeSuccess: false,
        badgeSkipped: true,
        deploySuccess: false,
        deploySkipped: true,
        voidSuccess: false,
        voidSkipped: true,
        catsSuccess: false,
        catsSkipped: true,
        wrapSuccess: false,
        wrapSkipped: true,
        successfulTxs: 0,
      });
      continue;
    }

    const walletResult = {
      address: wallet.address,
      balance: balanceInfo.formatted,
      badgeSuccess: false,
      badgeSkipped: false,
      deploySuccess: false,
      deploySkipped: false,
      voidSuccess: false,
      voidSkipped: false,
      catsSuccess: false,
      catsSkipped: false,
      wrapSuccess: false,
      wrapSkipped: false,
      znsSuccess: false,
      znsSkipped: false,
      successfulTxs: 0,
    };

    // --- TASK 1: Mint LitVM Badge OnChainGM ---
    logStep(1, TOTAL_STEPS, "Mint LitVM Badge (OnChainGM)");
    try {
      const badgeRes = await mintLitVMBadge(wallet, balanceInfo);
      if (badgeRes.status === "SUCCESS") {
        logSuccess(badgeRes.message, badgeRes.txHash, CONFIG.EXPLORER_URL);
        walletResult.badgeSuccess = true;
        walletResult.successfulTxs++;
      } else {
        logSkip(badgeRes.message);
        walletResult.badgeSkipped = true;
      }
    } catch (err) {
      logError(`Gagal Mint Badge: ${err.message}`);
    }
    await sleep(CONFIG.SETTINGS.DELAY_BETWEEN_TX_MS);

    // --- TASK 2: Daily GM OnChainGM Check-in ---
    balanceInfo = await safeRefreshBalance(wallet.address, balanceInfo);
    logStep(2, TOTAL_STEPS, "Daily GM Check-in (GMCards)");
    try {
      const gmRes = await claimDailyGM(wallet, balanceInfo);
      if (gmRes.status === "SUCCESS") {
        logSuccess(gmRes.message, gmRes.txHash, CONFIG.EXPLORER_URL);
        walletResult.successfulTxs++;
      } else {
        logSkip(gmRes.message);
      }
    } catch (err) {
      logError(`Gagal Daily GM: ${err.message}`);
    }
    await sleep(CONFIG.SETTINGS.DELAY_BETWEEN_TX_MS);

    // --- TASK 3: Deploy Smart Contract ---
    balanceInfo = await safeRefreshBalance(wallet.address, balanceInfo);
    logStep(3, TOTAL_STEPS, "Deploy Smart Contract (ERC-20)");
    let deployedContractAddress = null;
    let contractAbi = null;
    try {
      const deployRes = await deploySmartContract(wallet, balanceInfo, i + 1);
      if (deployRes.status === "SUCCESS") {
        logSuccess(deployRes.message, deployRes.txHash, CONFIG.EXPLORER_URL);
        console.log(`${getTime()}     ${chalk.gray("Contract:")} ${chalk.green.bold(deployRes.contractAddress)}`);
        deployedContractAddress = deployRes.contractAddress;
        contractAbi = deployRes.abi;
        walletResult.deploySuccess = true;
        walletResult.successfulTxs++;
      } else {
        logSkip(deployRes.message);
        walletResult.deploySkipped = true;
      }
    } catch (err) {
      logError(`Gagal Deploy Contract: ${err.message}`);
    }
    await sleep(CONFIG.SETTINGS.DELAY_BETWEEN_TX_MS);

    // --- TASK 4: Ecosystem Interaction ---
    logStep(4, TOTAL_STEPS, "Ecosystem Interaction (Token Transfer)");
    if (deployedContractAddress && contractAbi) {
      try {
        const interactRes = await interactEcosystem(wallet, deployedContractAddress, contractAbi);
        if (interactRes.status === "SUCCESS") {
          logSuccess(interactRes.message, interactRes.txHash, CONFIG.EXPLORER_URL);
          walletResult.successfulTxs++;
        } else {
          logSkip(interactRes.message);
        }
      } catch (err) {
        logError(`Gagal Interaksi: ${err.message}`);
      }
    } else {
      logSkip("Dilewati karena tidak ada kontrak aktif");
    }
    await sleep(CONFIG.SETTINGS.DELAY_BETWEEN_TX_MS);

    // --- TASK 5: The Silver Void (Burn & Ritual Rank) ---
    balanceInfo = await safeRefreshBalance(wallet.address, balanceInfo);
    logStep(5, TOTAL_STEPS, "The Silver Void: Burn & Ritual");
    try {
      const voidRes = await burnSilverVoid(wallet, balanceInfo);
      if (voidRes.status === "SUCCESS") {
        logSuccess(voidRes.message, voidRes.txHash, CONFIG.EXPLORER_URL);
        walletResult.voidSuccess = true;
        walletResult.successfulTxs++;
      } else {
        logSkip(voidRes.message);
        walletResult.voidSkipped = true;
      }
    } catch (err) {
      logError(`Gagal Silver Void: ${err.message}`);
    }
    await sleep(CONFIG.SETTINGS.DELAY_BETWEEN_TX_MS);

    // --- TASK 6: DrunkenCats Check-In NFT ---
    balanceInfo = await safeRefreshBalance(wallet.address, balanceInfo);
    logStep(6, TOTAL_STEPS, "DrunkenCats: Daily Check-In NFT");
    try {
      const catsRes = await checkInDrunkenCats(wallet, balanceInfo);
      if (catsRes.status === "SUCCESS") {
        logSuccess(catsRes.message, catsRes.txHash, CONFIG.EXPLORER_URL);
        walletResult.catsSuccess = true;
        walletResult.successfulTxs++;
      } else {
        logSkip(catsRes.message);
        walletResult.catsSkipped = true;
      }
    } catch (err) {
      logError(`Gagal DrunkenCats: ${err.message}`);
    }
    await sleep(CONFIG.SETTINGS.DELAY_BETWEEN_TX_MS);

    // --- TASK 7: Wrap zkLTC (DeFi / DEX interaction) ---
    balanceInfo = await safeRefreshBalance(wallet.address, balanceInfo);
    logStep(7, TOTAL_STEPS, "Wrap zkLTC -> WzkLTC (DeFi)");
    try {
      const wrapRes = await wrapZkLTC(wallet, balanceInfo);
      if (wrapRes.status === "SUCCESS") {
        logSuccess(wrapRes.message, wrapRes.txHash, CONFIG.EXPLORER_URL);
        walletResult.wrapSuccess = true;
        walletResult.successfulTxs++;
      } else {
        logSkip(wrapRes.message);
        walletResult.wrapSkipped = true;
      }
    } catch (err) {
      logError(`Gagal Wrap zkLTC: ${err.message}`);
    }
    await sleep(CONFIG.SETTINGS.DELAY_BETWEEN_TX_MS);

    // --- TASK 8: ZNS Connect Identity Pass (Arkada Quest) ---
    balanceInfo = await safeRefreshBalance(wallet.address, balanceInfo);
    logStep(8, TOTAL_STEPS, "ZNS Connect: Identity Pass");
    try {
      const znsRes = await mintZNSPass(wallet, balanceInfo);
      if (znsRes.status === "SUCCESS") {
        logSuccess(znsRes.message, znsRes.txHash, CONFIG.EXPLORER_URL);
        walletResult.znsSuccess = true;
        walletResult.successfulTxs++;
      } else {
        logSkip(znsRes.message);
        walletResult.znsSkipped = true;
      }
    } catch (err) {
      logError(`Gagal Mint ZNS Pass: ${err.message}`);
    }

    summaryResults.push(walletResult);

    if (i < keys.length - 1) {
      console.log(`\n${getTime()} ${chalk.gray(`Menunggu jeda ${CONFIG.SETTINGS.DELAY_BETWEEN_WALLETS_MS / 1000} detik sebelum wallet berikutnya...`)}`);
      await sleep(CONFIG.SETTINGS.DELAY_BETWEEN_WALLETS_MS);
    }
  }

  logSummary(summaryResults);
}

main().catch((err) => {
  console.error(chalk.red("\n⛔ Fatal error:"), err);
  process.exit(1);
});
