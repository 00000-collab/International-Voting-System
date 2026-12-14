import React from 'react';
import { Menu, RefreshCw, Sun, Moon } from 'lucide-react';
import NetworkStatus from './NetworkStatus.jsx';
import WalletControl from './WalletControl.jsx';
import Breadcrumbs from './Breadcrumbs.jsx';

export default function Header({
  currentNav,
  onOpenMobileMenu,
  onNavigateOverview,
  account,
  chainId,
  balance,
  loading,
  isRefreshing,
  darkTheme,
  walletMenuOpen,
  setWalletMenuOpen,
  onSwitchSepolia,
  onRefresh,
  onToggleTheme,
  onConnectWallet,
  onSwitchWallet,
  onDisconnectWallet,
  onCopyAddress
}) {
  return (
    <header className="app-header h-16 flex-shrink-0 bg-white border-b border-[#E3E8EF] px-4 sm:px-6 flex items-center justify-between gap-3 z-30 relative">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-[#D5B875]" />
      <div className="flex items-center space-x-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden header-icon-btn p-2 rounded-lg border border-[#E3E8EF] text-[#182638] flex-shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <Breadcrumbs
            items={[
              { label: 'International Governance', onClick: onNavigateOverview },
              { label: currentNav?.label || 'Overview' }
            ]}
          />
          <div className="header-title text-sm font-bold text-[#14243A] truncate">
            {currentNav?.headerTitle || currentNav?.label}
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2 flex-shrink-0">
        <NetworkStatus account={account} chainId={chainId} onSwitchSepolia={onSwitchSepolia} />

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="header-icon-btn p-2 rounded-lg border border-[#E3E8EF] text-[#718096] hover:text-[#17847C] cursor-pointer transition"
          title="Refresh Blockchain State"
          aria-label="Refresh Blockchain State"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#17847C]' : ''}`} />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="header-icon-btn p-2 rounded-lg border border-[#E3E8EF] text-[#718096] hover:text-[#17847C] cursor-pointer transition"
          title={darkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label="Toggle Theme"
        >
          {darkTheme ? <Sun className="w-4 h-4 text-[#D5B875]" /> : <Moon className="w-4 h-4" />}
        </button>

        <WalletControl
          account={account}
          balance={balance}
          loading={loading}
          walletMenuOpen={walletMenuOpen}
          setWalletMenuOpen={setWalletMenuOpen}
          onConnect={onConnectWallet}
          onSwitchWallet={onSwitchWallet}
          onDisconnect={onDisconnectWallet}
          onCopyAddress={onCopyAddress}
        />
      </div>
    </header>
  );
}
