import { ethers } from "ethers";
import { CONFIG } from "../config.js";
import { getProvider, withRetry, sleep } from "./web3Helper.js";
import { getCustomTokenContract } from "./contractBytecode.js";

/**
 * Task 1: Mint Badge LitVM di OnChainGM
 */
export async function mintLitVMBadge(wallet, balanceInfo) {
  const provider = getProvider();
  const contractAddress = CONFIG.CONTRACTS.BADGE_LITVM;
  const priceWei = BigInt(CONFIG.CONTRACTS.BADGE_PRICE_WEI);

  try {
    const badgeAbi = ["function balanceOf(address) view returns (uint256)"];
    const badgeContract = new ethers.Contract(contractAddress, badgeAbi, provider);
    const existingBalance = await badgeContract.balanceOf(wallet.address);
    if (existingBalance > 0n) {
      return {
        status: "SKIPPED",
        message: `Sudah memiliki Badge (${existingBalance.toString()} NFT)`,
        txHash: null,
      };
    }
  } catch (err) {}

  if (balanceInfo.wei < priceWei + 50000000000000n) {
    return {
      status: "SKIPPED",
      message: `Saldo tidak mencukupi (${balanceInfo.formatted} zkLTC < 0.00035 zkLTC)`,
      txHash: null,
    };
  }

  return await withRetry(async () => {
    const data = "0x26092b83"; // publicMint()
    const feeData = await provider.getFeeData();
    const nonce = await provider.getTransactionCount(wallet.address, "pending");

    const gasLimit = await provider.estimateGas({
      from: wallet.address,
      to: contractAddress,
      data,
      value: priceWei,
    }).catch(() => 150000n);

    const tx = await wallet.sendTransaction({
      to: contractAddress,
      data,
      value: priceWei,
      gasLimit: (gasLimit * 120n) / 100n,
      gasPrice: feeData.gasPrice,
      nonce,
    });

    const receipt = await tx.wait(1);
    return {
      status: "SUCCESS",
      message: "Minting Badge LitVM Berhasil",
      txHash: receipt.hash,
    };
  });
}

/**
 * Task 2: Daily OnChainGM Check-in (GMCards)
 */
export async function claimDailyGM(wallet, balanceInfo) {
  const provider = getProvider();
  const contractAddress = CONFIG.CONTRACTS.GM_CARDS;
  const gmFee = 8000000000000000n; // 0.008 zkLTC

  if (balanceInfo.wei < gmFee + 50000000000000n) {
    return {
      status: "SKIPPED",
      message: `Saldo tidak mencukupi untuk Daily GM (${balanceInfo.formatted} zkLTC < 0.0085 zkLTC)`,
      txHash: null,
    };
  }

  return await withRetry(async () => {
    const iface = new ethers.Interface(["function onChainGM(address) payable"]);
    const data = iface.encodeFunctionData("onChainGM", [wallet.address]);

    const feeData = await provider.getFeeData();
    const nonce = await provider.getTransactionCount(wallet.address, "pending");

    const gasLimit = await provider.estimateGas({
      from: wallet.address,
      to: contractAddress,
      data,
      value: gmFee,
    }).catch(() => 120000n);

    const tx = await wallet.sendTransaction({
      to: contractAddress,
      data,
      value: gmFee,
      gasLimit: (gasLimit * 120n) / 100n,
      gasPrice: feeData.gasPrice,
      nonce,
    });

    const receipt = await tx.wait(1);
    return {
      status: "SUCCESS",
      message: "Daily GM Check-in Berhasil",
      txHash: receipt.hash,
    };
  });
}

/**
 * Task 3: Deploy Smart Contract (Custom ERC-20)
 */
export async function deploySmartContract(wallet, balanceInfo, index = 1) {
  const provider = getProvider();

  if (balanceInfo.wei < 20000000000000n) {
    return {
      status: "SKIPPED",
      message: `Saldo tidak mencukupi untuk Deploy Contract (${balanceInfo.formatted} zkLTC)`,
      contractAddress: null,
      txHash: null,
    };
  }

  return await withRetry(async () => {
    const tokenName = `LitForge Token #${index}`;
    const tokenSymbol = `LFT${index}`;
    const initialSupply = 1000000;

    const { abi, bytecode } = getCustomTokenContract(tokenName, tokenSymbol, initialSupply);
    const factory = new ethers.ContractFactory(abi, bytecode, wallet);

    const feeData = await provider.getFeeData();
    const nonce = await provider.getTransactionCount(wallet.address, "pending");

    const deployTx = await factory.getDeployTransaction(tokenName, tokenSymbol, initialSupply);
    const gasLimit = await provider.estimateGas({
      from: wallet.address,
      data: deployTx.data,
    }).catch(() => 800000n);

    const tx = await wallet.sendTransaction({
      data: deployTx.data,
      gasLimit: (gasLimit * 120n) / 100n,
      gasPrice: feeData.gasPrice,
      nonce,
    });

    const receipt = await tx.wait(1);
    return {
      status: "SUCCESS",
      message: `Deploy Contract: ${tokenName} (${tokenSymbol})`,
      contractAddress: receipt.contractAddress,
      txHash: receipt.hash,
      abi,
    };
  });
}

/**
 * Task 4: Ecosystem Interaction (Transfer Token dari Kontrak yang Dideploy)
 */
export async function interactEcosystem(wallet, deployedContractAddress, tokenAbi) {
  if (!deployedContractAddress) {
    return {
      status: "SKIPPED",
      message: "Tidak ada kontrak yang dideploy untuk berinteraksi",
      txHash: null,
    };
  }

  const provider = getProvider();

  return await withRetry(async () => {
    const contract = new ethers.Contract(deployedContractAddress, tokenAbi, wallet);
    const transferAmount = ethers.parseUnits("10", 18);

    const feeData = await provider.getFeeData();
    const nonce = await provider.getTransactionCount(wallet.address, "pending");

    const tx = await contract.transfer(wallet.address, transferAmount, {
      gasPrice: feeData.gasPrice,
      nonce,
    });

    const receipt = await tx.wait(1);
    return {
      status: "SUCCESS",
      message: `Interaksi Ekosistem: Self-Transfer 10 Token`,
      txHash: receipt.hash,
    };
  });
}

/**
 * Task 5: The Silver Void (Burn & Ritual)
 * Contract: 0x0AD3f776C45FF457d2d8e211A3174A4Db201b656
 * Function: burn() (0x44df8e70)
 * Value: 0.0001 zkLTC
 */
export async function burnSilverVoid(wallet, balanceInfo) {
  const provider = getProvider();
  const contractAddress = CONFIG.CONTRACTS.SILVER_VOID_RITUAL;
  const burnAmount = BigInt(CONFIG.CONTRACTS.SILVER_VOID_BURN_WEI);

  if (balanceInfo.wei < burnAmount + 20000000000000n) {
    return {
      status: "SKIPPED",
      message: `Saldo tidak mencukupi untuk Burn Silver Void (${balanceInfo.formatted} zkLTC)`,
      txHash: null,
    };
  }

  return await withRetry(async () => {
    const data = "0x44df8e70"; // burn()
    const feeData = await provider.getFeeData();
    const nonce = await provider.getTransactionCount(wallet.address, "pending");

    const gasLimit = await provider.estimateGas({
      from: wallet.address,
      to: contractAddress,
      data,
      value: burnAmount,
    }).catch(() => 150000n);

    const tx = await wallet.sendTransaction({
      to: contractAddress,
      data,
      value: burnAmount,
      gasLimit: (gasLimit * 120n) / 100n,
      gasPrice: feeData.gasPrice,
      nonce,
    });

    const receipt = await tx.wait(1);
    return {
      status: "SUCCESS",
      message: "The Silver Void: Burn 0.0001 zkLTC Berhasil",
      txHash: receipt.hash,
    };
  });
}

/**
 * Task 6: DrunkenCats Daily Check-In NFT (DCKC)
 * Contract: 0x6004A98E4295A7566Fd46083Efa9e648337677F3
 * Function: checkIn() (0x183ff085)
 * Value: 0 zkLTC (Free)
 */
export async function checkInDrunkenCats(wallet, balanceInfo) {
  const provider = getProvider();
  const contractAddress = CONFIG.CONTRACTS.DRUNKEN_CATS_CHECKIN;

  if (balanceInfo.wei < 20000000000000n) {
    return {
      status: "SKIPPED",
      message: `Saldo gas tidak mencukupi (${balanceInfo.formatted} zkLTC)`,
      txHash: null,
    };
  }

  return await withRetry(async () => {
    const data = "0x183ff085"; // checkIn()
    const feeData = await provider.getFeeData();
    const nonce = await provider.getTransactionCount(wallet.address, "pending");

    const gasLimit = await provider.estimateGas({
      from: wallet.address,
      to: contractAddress,
      data,
      value: 0n,
    }).catch(() => 120000n);

    const tx = await wallet.sendTransaction({
      to: contractAddress,
      data,
      value: 0n,
      gasLimit: (gasLimit * 120n) / 100n,
      gasPrice: feeData.gasPrice,
      nonce,
    });

    const receipt = await tx.wait(1);
    return {
      status: "SUCCESS",
      message: "DrunkenCats Check-In NFT Berhasil",
      txHash: receipt.hash,
    };
  });
}

/**
 * Task 7: Wrap zkLTC (DeFi Deposit on WzkLTC)
 * Contract: 0x9bFada6C2BDbA88129da349BF7568C76a750C495
 * Function: deposit() (0xd0e30db0)
 * Value: 0.0001 zkLTC
 */
export async function wrapZkLTC(wallet, balanceInfo) {
  const provider = getProvider();
  const contractAddress = CONFIG.CONTRACTS.WZKLTC_CONTRACT;
  const wrapAmount = BigInt(CONFIG.CONTRACTS.WRAP_AMOUNT_WEI);

  if (balanceInfo.wei < wrapAmount + 20000000000000n) {
    return {
      status: "SKIPPED",
      message: `Saldo tidak mencukupi untuk Wrap zkLTC (${balanceInfo.formatted} zkLTC)`,
      txHash: null,
    };
  }

  return await withRetry(async () => {
    const data = "0xd0e30db0"; // deposit()
    const feeData = await provider.getFeeData();
    const nonce = await provider.getTransactionCount(wallet.address, "pending");

    const gasLimit = await provider.estimateGas({
      from: wallet.address,
      to: contractAddress,
      data,
      value: wrapAmount,
    }).catch(() => 80000n);

    const tx = await wallet.sendTransaction({
      to: contractAddress,
      data,
      value: wrapAmount,
      gasLimit: (gasLimit * 120n) / 100n,
      gasPrice: feeData.gasPrice,
      nonce,
    });

    const receipt = await tx.wait(1);
    return {
      status: "SUCCESS",
      message: "Wrap 0.0001 zkLTC -> WzkLTC Berhasil",
      txHash: receipt.hash,
    };
  });
}

/**
 * Task 8: ZNS Connect Identity Pass (Arkada Quest)
 * Contract: 0x5f2a4e81536A29814ef96602Bb5D3875C931AdF0
 * Function: mint() (0x1249c58b)
 * Value: 0.002 zkLTC
 */
export async function mintZNSPass(wallet, balanceInfo) {
  const provider = getProvider();
  const contractAddress = CONFIG.CONTRACTS.ZNS_PASS;
  const priceWei = BigInt(CONFIG.CONTRACTS.ZNS_PASS_PRICE_WEI);

  try {
    const passAbi = ["function balanceOf(address) view returns (uint256)"];
    const passContract = new ethers.Contract(contractAddress, passAbi, provider);
    const existingBalance = await passContract.balanceOf(wallet.address);
    if (existingBalance > 0n) {
      return {
        status: "SKIPPED",
        message: `Sudah memiliki ZNS Pass (${existingBalance.toString()} NFT)`,
        txHash: null,
      };
    }
  } catch (err) {}

  if (balanceInfo.wei < priceWei + 50000000000000n) {
    return {
      status: "SKIPPED",
      message: `Saldo tidak mencukupi untuk ZNS Pass (${balanceInfo.formatted} zkLTC < 0.00205 zkLTC)`,
      txHash: null,
    };
  }

  return await withRetry(async () => {
    const data = "0x1249c58b"; // mint()
    const feeData = await provider.getFeeData();
    const nonce = await provider.getTransactionCount(wallet.address, "pending");

    const gasLimit = await provider.estimateGas({
      from: wallet.address,
      to: contractAddress,
      data,
      value: priceWei,
    }).catch(() => 150000n);

    const tx = await wallet.sendTransaction({
      to: contractAddress,
      data,
      value: priceWei,
      gasLimit: (gasLimit * 120n) / 100n,
      gasPrice: feeData.gasPrice,
      nonce,
    });

    const receipt = await tx.wait(1);
    return {
      status: "SUCCESS",
      message: "Mint ZNS Connect Identity Pass Berhasil",
      txHash: receipt.hash,
    };
  });
}
