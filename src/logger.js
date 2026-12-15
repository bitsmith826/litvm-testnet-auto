import chalk from "chalk";

const WIDTH = 76;
const INNER_WIDTH = WIDTH - 4;

export const hr = (char = "─", color = chalk.cyan) => color(char.repeat(WIDTH));

export const getTime = () => chalk.gray(`[${new Date().toLocaleTimeString()}]`);

export const centerText = (text, width = WIDTH) => {
  const visibleLen = text.replace(/\u001b\[[0-9;]*m/g, "").length;
  const totalPad = Math.max(0, width - visibleLen);
  const leftPad = Math.floor(totalPad / 2);
  const rightPad = totalPad - leftPad;
  return " ".repeat(leftPad) + text + " ".repeat(rightPad);
};

export function printBanner() {
  console.log("\n" + hr("═", chalk.cyan.bold));
  console.log(chalk.cyan.bold(centerText("⚡ LITVM LITEFORGE TESTNET AUTO BOT (ULTIMATE) ⚡")));
  console.log(chalk.gray(centerText("OnChainGM • Deploy • Silver Void • DrunkenCats • WzkLTC")));
  console.log(chalk.gray(centerText("Chain ID: 4441 | Gas: zkLTC | Multi-Wallet CLI")));
  console.log(hr("═", chalk.cyan.bold) + "\n");
}

export function printWalletHeader(index, total, address, balanceFormatted, symbol = "zkLTC") {
  const title = ` WALLET [${index}/${total}] `;
  const lineLen = Math.max(0, WIDTH - title.length - 2);
  const leftLine = "─".repeat(Math.floor(lineLen / 2));
  const rightLine = "─".repeat(Math.ceil(lineLen / 2));

  console.log("\n" + chalk.blue(`┌${leftLine}${chalk.bold.yellow(title)}${rightLine}┐`));
  console.log(chalk.blue("│ ") + chalk.white("Address : ") + chalk.green.bold(address.padEnd(INNER_WIDTH - 10)) + chalk.blue(" │"));
  console.log(chalk.blue("│ ") + chalk.white("Saldo   : ") + chalk.yellow.bold(`${balanceFormatted} ${symbol}`.padEnd(INNER_WIDTH - 10)) + chalk.blue(" │"));
  console.log(chalk.blue(`└${"─".repeat(WIDTH - 2)}┘`));
}

export function logStep(stepNum, totalSteps, title) {
  console.log(`${getTime()} ${chalk.bgMagenta.black.bold(` [${stepNum}/${totalSteps}] `)} ${chalk.magenta.bold(title)}`);
}

export function logSuccess(message, txHash = null, explorerUrl = null) {
  console.log(`${getTime()}   ${chalk.green("✔")} ${chalk.white(message)}`);
  if (txHash) {
    console.log(`${getTime()}     ${chalk.gray("Tx Hash:")} ${chalk.cyan(txHash)}`);
    if (explorerUrl) {
      console.log(`${getTime()}     ${chalk.gray("Explorer:")} ${chalk.gray(`${explorerUrl}/tx/${txHash}`)}`);
    }
  }
}

export function logSkip(reason) {
  console.log(`${getTime()}   ${chalk.yellow("↷")} ${chalk.yellow("SKIP:")} ${chalk.gray(reason)}`);
}

export function logError(errorMsg) {
  console.log(`${getTime()}   ${chalk.red("✖")} ${chalk.red.bold("ERROR:")} ${chalk.red(errorMsg)}`);
}

export function logSummary(results) {
  console.log("\n" + hr("═", chalk.green.bold));
  console.log(chalk.green.bold(centerText("📊 REKAPITULASI HASIL EKSEKUSI MISSION 📊")));
  console.log(hr("═", chalk.green.bold));

  console.log(
    chalk.cyan.bold(
      ` ${"No".padEnd(4)}${"Address".padEnd(24)}${"Saldo".padEnd(10)}${"Badge".padEnd(8)}${"Deploy".padEnd(8)}${"Void".padEnd(8)}${"Cats".padEnd(8)}${"Wrap".padEnd(8)}${"ZNS"}`
    )
  );
  console.log(hr("─", chalk.gray));

  let totalSuccessfulTx = 0;

  results.forEach((r, idx) => {
    const no = (idx + 1).toString().padEnd(4);
    const addr = (r.address.substring(0, 6) + "..." + r.address.substring(r.address.length - 4)).padEnd(24);
    const balance = `${parseFloat(r.balance).toFixed(4)}`.padEnd(10);
    const badgeStatus = (r.badgeSuccess ? chalk.green("✔") : r.badgeSkipped ? chalk.yellow("↷") : chalk.red("✖")).padEnd(14);
    const deployStatus = (r.deploySuccess ? chalk.green("✔") : r.deploySkipped ? chalk.yellow("↷") : chalk.red("✖")).padEnd(14);
    const voidStatus = (r.voidSuccess ? chalk.green("✔") : r.voidSkipped ? chalk.yellow("↷") : chalk.red("✖")).padEnd(14);
    const catsStatus = (r.catsSuccess ? chalk.green("✔") : r.catsSkipped ? chalk.yellow("↷") : chalk.red("✖")).padEnd(14);
    const wrapStatus = (r.wrapSuccess ? chalk.green("✔") : r.wrapSkipped ? chalk.yellow("↷") : chalk.red("✖")).padEnd(14);
    const znsStatus = r.znsSuccess ? chalk.green("✔") : r.znsSkipped ? chalk.yellow("↷") : chalk.red("✖");

    totalSuccessfulTx += r.successfulTxs;

    console.log(` ${no}${addr}${balance}${badgeStatus}${deployStatus}${voidStatus}${catsStatus}${wrapStatus}${znsStatus}`);
  });

  console.log(hr("═", chalk.green.bold));
  console.log(
    `${getTime()} ${chalk.bgGreen.black.bold(" SELESAI ")} ${chalk.white("Total Wallet: ")}${chalk.yellow.bold(results.length)}${chalk.gray(" | ")}${chalk.white("Total Tx Sukses: ")}${chalk.green.bold(totalSuccessfulTx)}`
  );
  console.log(hr("═", chalk.green.bold) + "\n");
}
