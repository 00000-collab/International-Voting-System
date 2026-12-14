import React from 'react';
import { ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { CONTRACT_ADDRESS, SEPOLIA_CHAIN_ID, SEPOLIA_RPC_URL } from '../contracts/contractConfig.js';

export default function SettingsPage({
  darkTheme,
  setDarkTheme,
  sidebarCollapsed,
  setSidebarCollapsed,
  account,
  balance,
  chainId,
  adminAddress
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Application Settings"
        description="Manage appearance, wallet details, Sepolia network parameters, and workspace preferences."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Appearance */}
        <div className="gov-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2.5">Appearance</h2>
          <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
            <div>
              <div className="text-xs font-bold text-[#14243A]">Interface Theme</div>
              <div className="text-[11px] text-[#718096]">Switch between Institutional Light and Enterprise Dark mode.</div>
            </div>
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setDarkTheme(false)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${!darkTheme ? 'btn-primary' : 'btn-secondary'}`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setDarkTheme(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${darkTheme ? 'btn-primary' : 'btn-secondary'}`}
              >
                Dark
              </button>
            </div>
          </div>
        </div>

        {/* Application Preferences */}
        <div className="gov-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2.5">Application Preferences</h2>
          <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
            <div>
              <div className="text-xs font-bold text-[#14243A]">Sidebar Layout</div>
              <div className="text-[11px] text-[#718096]">Choose expanded labels or compact icon-only desktop sidebar.</div>
            </div>
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${!sidebarCollapsed ? 'btn-primary' : 'btn-secondary'}`}
              >
                Expanded
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${sidebarCollapsed ? 'btn-primary' : 'btn-secondary'}`}
              >
                Compact
              </button>
            </div>
          </div>
        </div>

        {/* Wallet Information */}
        <div className="gov-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2.5">Wallet Information</h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-2 p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <span className="font-semibold text-[#718096]">Status</span>
              <StatusBadge label={account ? 'Connected' : 'Disconnected'} tone={account ? 'success' : 'slate'} />
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <span className="font-semibold text-[#718096]">Address</span>
              <span className="font-mono text-[#14243A] break-all">{account || 'Not connected'}</span>
            </div>
            <div className="flex justify-between gap-2 p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <span className="font-semibold text-[#718096]">Native Balance</span>
              <span className="font-mono font-semibold text-[#14243A]">{account ? `${balance} ETH` : '—'}</span>
            </div>
          </div>
        </div>

        {/* Network & Smart Contract Information */}
        <div className="gov-card p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-2.5">
            <h2 className="text-sm font-bold text-[#14243A]">Network Information</h2>
            <a
              href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 text-xs font-semibold text-[#17847C] hover:underline"
            >
              <span>Etherscan</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-2 p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <span className="font-semibold text-[#718096]">Target Network</span>
              <span className="font-semibold text-[#14243A]">Sepolia (Chain ID: {chainId || SEPOLIA_CHAIN_ID})</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <span className="font-semibold text-[#718096]">Deployed contract</span>
              <span className="font-mono text-[#14243A] break-all">{CONTRACT_ADDRESS}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <span className="font-semibold text-[#718096]">Public RPC</span>
              <span className="font-mono text-[#182638] break-all">{SEPOLIA_RPC_URL}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <span className="font-semibold text-[#718096]">Administrator</span>
              <span className="font-mono text-[#182638] break-all">{adminAddress || 'Loading...'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
