import React from 'react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import NotificationSystem from './NotificationSystem.jsx';

export default function AppLayout({
  navItems,
  activePage,
  currentNav,
  onSelectPage,
  sidebarCollapsed,
  onToggleCollapse,
  mobileNavOpen,
  setMobileNavOpen,
  isAdmin,
  kycStatus,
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
  onCopyAddress,
  statusMsg,
  onDismissNotification,
  children
}) {
  return (
    <div
      className={`min-h-screen lg:h-screen lg:overflow-hidden flex transition-colors duration-200 ${
        darkTheme ? 'civic-dark' : 'civic-light-bg'
      }`}
    >
      <Sidebar
        navItems={navItems}
        activePage={activePage}
        onSelectPage={onSelectPage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={onToggleCollapse}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        isAdmin={isAdmin}
        kycStatus={kycStatus}
      />

      <div className="flex-1 flex flex-col min-w-0 lg:h-screen">
        <Header
          currentNav={currentNav}
          onOpenMobileMenu={() => setMobileNavOpen(true)}
          onNavigateOverview={() => onSelectPage('overview')}
          account={account}
          chainId={chainId}
          balance={balance}
          loading={loading}
          isRefreshing={isRefreshing}
          darkTheme={darkTheme}
          walletMenuOpen={walletMenuOpen}
          setWalletMenuOpen={setWalletMenuOpen}
          onSwitchSepolia={onSwitchSepolia}
          onRefresh={onRefresh}
          onToggleTheme={onToggleTheme}
          onConnectWallet={onConnectWallet}
          onSwitchWallet={onSwitchWallet}
          onDisconnectWallet={onDisconnectWallet}
          onCopyAddress={onCopyAddress}
        />

        {statusMsg?.text && (
          <div className="px-4 sm:px-6 pt-3 flex-shrink-0">
            <NotificationSystem
              statusMsg={statusMsg}
              darkTheme={darkTheme}
              onDismiss={onDismissNotification}
            />
          </div>
        )}

        <main className="flex-1 lg:overflow-y-auto p-4 sm:p-6">
          <div className="max-w-[1280px] mx-auto space-y-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
