import { Contract, BrowserProvider } from 'ethers';
import TicketingABI from '../src/contracts/Ticketing.json';
import { getContractAddress } from './web3';

export async function mintTicket(
  signer: any,
  eventTitle: string,
  holderName: string
) {
  const contractAddress = getContractAddress();
  const contract = new Contract(contractAddress, TicketingABI.abi, signer);

  try {
    const tx = await contract.mintTicket(eventTitle, holderName, {
      value: 0, // Adjust if your contract requires payment
    });

    const receipt = await tx.wait();
    
    return {
      txHash: tx.hash,
      blockNumber: receipt?.blockNumber,
      timestamp: new Date().toISOString(),
      success: true,
    };
  } catch (error) {
    console.error('Ticket minting error:', error);
    throw error;
  }
}

export async function getTicket(provider: BrowserProvider, ticketId: number) {
  const contractAddress = getContractAddress();
  const contract = new Contract(contractAddress, TicketingABI.abi, provider);

  try {
    const ticket = await contract.getTicket(ticketId);
    return ticket;
  } catch (error) {
    console.error('Error fetching ticket:', error);
    throw error;
  }
}
