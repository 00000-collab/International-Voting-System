import React from 'react';
import {
  Globe,
  LayoutDashboard,
  Vote,
  Users,
  UserCheck,
  ChartNoAxesCombined,
  History,
  ShieldCheck,
  Settings,
  RefreshCw,
  Sun,
  Moon,
  ArrowRight
} from 'lucide-react';
import NetworkStatus from '../components/NetworkStatus.jsx';
import WalletControl from '../components/WalletControl.jsx';
import NotificationSystem from '../components/NotificationSystem.jsx';

const MODULE_CARDS = [
  {
    id: 'overview',
    title: 'Overview',
    desc: 'Election summary, role status & telemetry.',
    icon: LayoutDashboard
  },
  {
    id: 'elections',
    title: 'Elections',
    desc: 'Browse sessions, statuses & schedules.',
    icon: Vote
  },
  {
    id: 'candidates',
    title: 'Candidates & Voting',
    desc: 'Review candidates & cast verified ballots.',
    icon: Users
  },
  {
    id: 'kyc',
    title: 'Voter Registration & KYC',
    desc: 'Two-step document & verifier verification.',
    icon: UserCheck
  },
  {
    id: 'results',
    title: 'Election Results',
    desc: 'Official tallies & winner certification.',
    icon: ChartNoAxesCombined
  },
  {
    id: 'audit',
    title: 'Audit History',
    desc: 'Inspect on-chain events & Sepolia txs.',
    icon: History
  },
  {
    id: 'admin',
    title: 'Admin Console',
    desc: 'Role-gated election & verifier controls.',
    icon: ShieldCheck
  },
  {
    id: 'settings',
    title: 'Settings',
    desc: 'Appearance, wallet & network info.',
    icon: Settings
  }
];

export default function HomePage({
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
  onNavigate
}) {
  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${darkTheme ? 'civic-dark' : 'civic-light-bg'}`}>
      {/* A. PROFESSIONAL HEADER */}
      <header className="app-header sticky top-0 z-40 h-16 bg-white border-b border-[#E3E8EF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#12243A] flex items-center justify-center flex-shrink-0">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="header-title text-sm sm:text-base font-bold text-[#12243A] tracking-tight truncate">
              International Voting System
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-1">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'elections', label: 'Elections' },
              { id: 'candidates', label: 'Voting' },
              { id: 'kyc', label: 'KYC' },
              { id: 'results', label: 'Results' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="px-2.5 py-1.5 rounded-md text-xs font-semibold text-[#667085] hover:text-[#12243A] hover:bg-[#F4F6FA] transition cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-2 flex-shrink-0">
            <NetworkStatus account={account} chainId={chainId} onSwitchSepolia={onSwitchSepolia} />

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="hidden sm:inline-flex header-icon-btn p-2 rounded-lg border border-[#E3E8EF] text-[#667085] hover:text-[#315EAB] cursor-pointer transition"
              title="Refresh Blockchain State"
              aria-label="Refresh Blockchain State"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#315EAB]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="header-icon-btn p-2 rounded-lg border border-[#E3E8EF] text-[#667085] hover:text-[#315EAB] cursor-pointer transition"
              title={darkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle Theme"
            >
              {darkTheme ? <Sun className="w-4 h-4 text-[#C58A27]" /> : <Moon className="w-4 h-4" />}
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
        </div>
      </header>

      {statusMsg?.text && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-3">
          <NotificationSystem statusMsg={statusMsg} darkTheme={darkTheme} onDismiss={onDismissNotification} />
        </div>
      )}

      {/* MAIN HOMEPAGE CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* B. MAIN TITLE & HERO IMAGE */}
        <section className="space-y-4">
          <div className="text-center space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#12243A]">
              International Voting System
            </h1>
          </div>

          <div className="gov-card overflow-hidden bg-[#12243A] border-[#E3E8EF] shadow-md">
            <img
              src="/images/hero-global-governance.jpg"
              alt="International Voting System — Global Democracy and Verified Blockchain Governance"
              className="w-full h-56 sm:h-72 lg:h-80 object-cover block"
            />
          </div>
        </section>

        {/* C. INTRODUCTION */}
        <section className="gov-card p-5 sm:p-6 text-center max-w-4xl mx-auto space-y-2">
          <h2 className="text-lg sm:text-xl font-bold text-[#12243A]">
            Building Trust in Digital Democracy
          </h2>
          <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
            International Voting System is a blockchain-powered platform designed to facilitate secure voter verification, transparent elections and verifiable digital governance for universities, institutions and international organizations. It combines identity verification with blockchain technology to support a reliable and accountable voting process.
          </p>
        </section>

        {/* D. FUNCTIONAL APPLICATION BUTTONS / CARDS (8 MODULES) */}
        <section aria-label="Application Modules" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {MODULE_CARDS.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="gov-card p-4 text-left flex items-start space-x-3 cursor-pointer group hover:-translate-y-0.5 hover:border-[#315EAB] transition-all"
              >
                <div className="w-9 h-9 rounded-lg bg-[#315EAB]/10 border border-[#315EAB]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#315EAB] transition-colors">
                  <Icon className="w-4 h-4 text-[#315EAB] group-hover:text-white transition-colors" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#12243A] group-hover:text-[#315EAB] transition-colors truncate">
                      {mod.title}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#667085] group-hover:text-[#315EAB] flex-shrink-0 transition-colors" />
                  </div>
                  <p className="text-[11px] text-[#667085] mt-0.5 leading-snug">{mod.desc}</p>
                </div>
              </button>
            );
          })}
        </section>
      </main>

      {/* E. COMPACT FOOTER */}
      <footer className="border-t border-[#E3E8EF] bg-[#12243A] text-slate-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-white">International Voting System</span>
          <span className="text-slate-400">&copy; {new Date().getFullYear()} International Voting System. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
