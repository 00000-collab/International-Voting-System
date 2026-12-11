import React from 'react';
import { AlertCircle } from 'lucide-react';
import { SEPOLIA_CHAIN_ID } from '../contracts/contractConfig.js';

export default function NetworkStatus({ account, chainId, onSwitchSepolia }) {
  const isWrongNetwork = Boolean(account && chainId && chainId !== SEPOLIA_CHAIN_ID);

  if (isWrongNetwork) {
    return (
      <button
        type="button"
        onClick={onSwitchSepolia}
        className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-[#C58A27] text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
      >
        <AlertCircle className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Switch to Sepolia</span>
      </button>
    );
  }

  return (
    <div
      className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-[#E3E8EF] header-icon-btn text-[11px] font-semibold"
      title={`Ethereum Sepolia Testnet (Chain ID ${SEPOLIA_CHAIN_ID})`}
    >
      <span className="w-2 h-2 rounded-full bg-[#18865B]" />
      <span>Sepolia</span>
    </div>
  );
}
