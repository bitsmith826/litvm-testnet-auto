import fs from "fs";
import path from "path";
import chalk from "chalk";
import { ethers } from "ethers";
import { CONFIG } from "./config.js";
import { parseAccount, getBalanceZkLTC, getProvider, sleep } from "./src/web3Helper.js";
import { getTime, hr, printBanner, logSuccess, logError, logSkip } from "./src/logger.js";

const PKEY_FILE = path.resolve("./pkey.txt");
const SEND_AMOUNT = ethers.parseEther("0.003"); // 0.003 zkLTC per wallet

async function main() {
  printBanner();
  console.log(`${getTime()} ${chalk.cyan.bold("🚀 AUTO-DISTRIBUTE GAS DARI WALLET 1 🚀")}\n`);

  const rawLines = fs.readFileSync(PKEY_FILE, "utf8").split(/\r?\n/);
  const keys = rawLines.map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));

  if (keys.length < 2) {
    console.log(chalk.red("⛔ Butuh minimal 2 wallet di pkey.txt untuk distribusi."));
    process.exit(1);
  }

  const senderWallet = parseAccount(keys[0]);
  const senderBalance = await getBalanceZkLTC(senderWallet.address);

  console.log(`${getTime()} ${chalk.white("Sender (Wallet 1):")} ${chalk.green.bold(senderWallet.address)}`);
  console.log(`${getTime()} ${chalk.white("Saldo Sender     :")} ${chalk.yellow.bold(senderBalance.formatted + " zkLTC")}\n`);

  const provider = getProvider();
  let successCount = 0;

  for (let i = 1; i < keys.length; i++) {
    const targetWallet = parseAccount(keys[i]);
    const targetBalance = await getBalanceZkLTC(targetWallet.address);

    // Hanya kirim jika saldo target masih di bawah 0.00035 zkLTC
    if (targetBalance.ether < CONFIG.SETTINGS.MIN_BALANCE_BADGE_ZKLTC) {
      console.log(
        `${getTime()} ${chalk.bgBlue.black.bold(` [Kirim ke Wallet ${i + 1}] `)} ${chalk.white(targetWallet.address)} (Saldo saat ini: ${targetBalance.formatted})`
      );

      try {
        const feeData = await provider.getFeeData();
        const nonce = await provider.getTransactionCount(senderWallet.address, "pending");

        const tx = await senderWallet.sendTransaction({
          to: targetWallet.address,
          value: SEND_AMOUNT,
          gasPrice: feeData.gasPrice,
          gasLimit: 25000n,
          nonce,
        });

        const receipt = await tx.wait(1);
        logSuccess(`Terkirim 0.003 zkLTC ke Wallet ${i + 1}`, receipt.hash, CONFIG.EXPLORER_URL);
        successCount++;
      } catch (err) {
        logError(`Gagal kirim ke Wallet ${i + 1}: ${err.message}`);
      }

      await sleep(2500);
    } else {
      console.log(
        `${getTime()} ${chalk.gray(`Wallet ${i + 1} (${targetWallet.address}) sudah punya saldo: ${targetBalance.formatted} zkLTC (Skip kirim)`)}`
      );
    }
  }

  console.log("\n" + hr("═", chalk.green.bold));
  console.log(`${getTime()} ${chalk.bgGreen.black.bold(" SELESAI ")} Distribusi selesai untuk ${chalk.yellow.bold(successCount)} wallet!`);
  console.log(hr("═", chalk.green.bold) + "\n");
}

main().catch(console.error);
