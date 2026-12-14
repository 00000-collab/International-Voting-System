import React from 'react';
import { KeyRound, Loader2, Check, RefreshCw, ExternalLink, LogOut } from 'lucide-react';

export default function WalletControl({
  account,
  balance,
  loading,
  walletMenuOpen,
  setWalletMenuOpen,
  onConnect,
  onSwitchWallet,
  onDisconnect,
  onCopyAddress
}) {
  if (!account) {
    return (
      <button
        type="button"
        onClick={onConnect}
        disabled={loading}
        className="btn-primary px-3.5 py-2 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer whitespace-nowrap"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
        <span>Connect Wallet</span>
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setWalletMenuOpen((prev) => !prev)}
        className="wallet-pill flex items-center space-x-2 bg-[#F5F6F8] border border-[#E3E8EF] rounded-lg px-2.5 py-1.5 cursor-pointer hover:border-[#17847C] transition"
      >
        <span className="w-2 h-2 rounded-full bg-[#198754] flex-shrink-0" />
        <div className="text-right leading-tight">
          <div className="wallet-pill-addr text-xs font-mono font-bold text-[#14243A]">
            {account.slice(0, 6)}...{account.slice(-4)}
          </div>
          <div className="text-[10px] font-semibold text-[#17847C] hidden sm:block">{balance} ETH</div>
        </div>
      </button>

      {walletMenuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setWalletMenuOpen(false)} aria-hidden="true" />
          <div className="absolute right-0 mt-2 w-60 rounded-xl gov-card p-2 shadow-xl z-50 space-y-1 text-xs">
          <div className="px-3 py-2 border-b border-[#E3E8EF]">
            <div className="text-[10px] uppercase font-bold text-[#718096]">Connected Wallet</div>
            <div className="font-mono font-semibold text-[#14243A] break-all mt-0.5">{account}</div>
          </div>
          <button
            type="button"
            onClick={onCopyAddress}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#17847C]/10 font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>Copy Address</span>
            <Check className="w-3.5 h-3.5 text-[#17847C]" />
          </button>
          <button
            type="button"
            onClick={onSwitchWallet}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#17847C]/10 font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>Switch Wallet Account</span>
            <RefreshCw className="w-3.5 h-3.5 text-[#17847C]" />
          </button>
          <a
            href={`https://sepolia.etherscan.io/address/${account}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => setWalletMenuOpen(false)}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#17847C]/10 font-semibold flex items-center justify-between"
          >
            <span>View on Etherscan</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#718096]" />
          </a>
          <div className="border-t border-[#E3E8EF] pt-1">
            <button
              type="button"
              onClick={onDisconnect}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-500/10 text-[#C74646] font-bold flex items-center justify-between cursor-pointer"
            >
              <span>Sign Out</span>
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
          </div>
        </>
      )}
    </div>
  );
}
