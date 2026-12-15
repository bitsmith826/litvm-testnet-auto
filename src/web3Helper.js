import { ethers } from "ethers";
import { CONFIG } from "../config.js";

let providerInstance = null;

export function getProvider() {
  if (!providerInstance) {
    providerInstance = new ethers.JsonRpcProvider(
      CONFIG.RPC_URL,
      {
        chainId: CONFIG.CHAIN_ID,
        name: CONFIG.NETWORK_NAME,
      },
      { staticNetwork: true }
    );
  }
  return providerInstance;
}

export function parseAccount(keyOrPhrase) {
  const trimmed = keyOrPhrase.trim();
  const provider = getProvider();

  // Cek apakah 12 atau 24 kata (mnemonic phrase)
  const words = trimmed.split(/\s+/);
  if (words.length >= 12 && words.length <= 24) {
    const mnemonicWallet = ethers.Wallet.fromPhrase(trimmed, provider);
    return mnemonicWallet;
  }

  // Private key hex
  let formattedKey = trimmed;
  if (!formattedKey.startsWith("0x")) {
    formattedKey = "0x" + formattedKey;
  }

  return new ethers.Wallet(formattedKey, provider);
}

export async function getBalanceZkLTC(address) {
  return await withRetry(async () => {
    const provider = getProvider();
    const balanceWei = await provider.getBalance(address);
    return {
      wei: balanceWei,
      ether: parseFloat(ethers.formatEther(balanceWei)),
      formatted: ethers.formatEther(balanceWei),
    };
  });
}

export async function withRetry(fn, maxRetries = CONFIG.SETTINGS.MAX_RETRIES, delayMs = CONFIG.SETTINGS.RETRY_DELAY_MS) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await sleep(delayMs * attempt);
      }
    }
  }
  throw lastError;
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
