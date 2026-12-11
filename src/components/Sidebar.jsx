import React from 'react';
import { Globe, X, PanelLeftClose, PanelLeftOpen, ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, SEPOLIA_CHAIN_ID } from '../contracts/contractConfig.js';

export default function Sidebar({
  navItems,
  activePage,
  onSelectPage,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  isAdmin,
  kycStatus
}) {
  const visibleItems = navItems.filter((item) => item.id !== 'admin' || isAdmin);

  const renderNavContent = (isCollapsed = false) => (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand Header */}
        <div className={`h-16 px-4 border-b border-white/10 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <button
            type="button"
            onClick={() => onSelectPage('overview')}
            className="flex items-center space-x-2.5 text-left cursor-pointer min-w-0"
            title="International Voting System"
          >
            <div className="w-8 h-8 rounded-lg bg-[#315EAB] flex items-center justify-center flex-shrink-0">
              <Globe className="w-4 h-4 text-white" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">International Voting</div>
                <div className="text-[10px] text-slate-400 truncate">Governance Suite</div>
              </div>
            )}
          </button>

          {!isCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden lg:inline-flex p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              title="Collapse Sidebar"
              aria-label="Collapse Sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isCollapsed && (
          <div className="px-2 pt-3 flex justify-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              title="Expand Sidebar"
              aria-label="Expand Sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="p-2.5 space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={isCollapsed ? item.label : undefined}
                onClick={() => {
                  onSelectPage(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-between px-3'} py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#315EAB] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center space-x-2.5 min-w-0">
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!isCollapsed && item.id === 'kyc' && kycStatus === 1 && (
                  <span className="w-2 h-2 rounded-full bg-[#C58A27] flex-shrink-0" title="Pending Verifier Review" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      {!isCollapsed ? (
        <div className="p-3.5 border-t border-white/10 text-[11px] text-slate-300 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 uppercase tracking-wider text-[10px] font-semibold">Sepolia</span>
            <span className="text-emerald-400 font-mono text-[10px]">ID {SEPOLIA_CHAIN_ID}</span>
          </div>
          <div className="font-mono text-[10px] text-slate-400 truncate">{CONTRACT_ADDRESS}</div>
          <a
            href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center space-x-1 text-[#4778C7] hover:underline font-medium"
          >
            <span>Etherscan Contract</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      ) : (
        <div className="p-3 border-t border-white/10 flex justify-center">
          <a
            href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            title="Inspect Contract on Sepolia Etherscan"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 bg-[#12243A] text-white border-r border-white/10 transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[244px]'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#12243A]/60 backdrop-blur-xs" onClick={onCloseMobile} />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[#12243A] text-white h-full shadow-2xl">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
