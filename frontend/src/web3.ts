import { BrowserProvider } from 'ethers';

declare global {
  interface Window {
    ethereum?: any;
  }
}

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS!;
const NETWORK_ID = parseInt(process.env.NEXT_PUBLIC_NETWORK_ID || '11155111');

export async function connectMetaMask() {
  if (!window.ethereum) {
    throw new Error('MetaMask not installed');
  }

  try {
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts',
    });

    const provider = new BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const network = await provider.getNetwork();

    if (Number(network.chainId) !== NETWORK_ID) {
      throw new Error(`Please switch to the correct network (Chain ID: ${NETWORK_ID})`);
    }

    return { provider, signer, accounts };
  } catch (error) {
    console.error('MetaMask connection error:', error);
    throw error;
  }
}

export function getContractAddress(): string {
  return CONTRACT_ADDRESS;
}

export interface Window {
  ethereum?: any;
}
