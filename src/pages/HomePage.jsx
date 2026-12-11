import React from 'react';
import {
  LayoutDashboard,
  Vote,
  Users,
  UserCheck,
  ChartNoAxesCombined,
  History,
  ShieldCheck,
  Settings,
  ArrowRight
} from 'lucide-react';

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

export default function HomePage({ onNavigate }) {
  return (
    <div className="space-y-5">
      {/* Main Title & Hero Image */}
      <section className="space-y-3">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12243A]">
            International Voting System
          </h1>
        </div>

        <div className="gov-card overflow-hidden bg-[#12243A] border-[#E3E8EF] shadow-sm">
          <img
            src="/images/hero-global-governance.jpg"
            alt="International Voting System — Global Democracy and Verified Blockchain Governance"
            className="w-full h-48 sm:h-60 lg:h-64 object-cover block"
          />
        </div>
      </section>

      {/* Introduction */}
      <section className="gov-card p-4 sm:p-5 text-center max-w-4xl mx-auto space-y-1.5">
        <h2 className="text-base sm:text-lg font-bold text-[#12243A]">
          Building Trust in Digital Democracy
        </h2>
        <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
          International Voting System is a blockchain-powered platform designed to facilitate secure voter verification, transparent elections and verifiable digital governance for universities, institutions and international organizations. It combines identity verification with blockchain technology to support a reliable and accountable voting process.
        </p>
      </section>

      {/* 8 Functional Application Cards */}
      <section aria-label="Application Modules" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {MODULE_CARDS.map((mod) => {
          const Icon = mod.icon;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onNavigate(mod.id)}
              className="gov-card p-3.5 text-left flex items-start space-x-3 cursor-pointer group hover:-translate-y-0.5 hover:border-[#315EAB] transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-[#315EAB]/10 border border-[#315EAB]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#315EAB] transition-colors">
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

      {/* Compact Footer */}
      <footer className="pt-3 border-t border-[#E3E8EF] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#667085]">
        <span className="font-semibold text-[#12243A]">International Voting System</span>
        <span>&copy; {new Date().getFullYear()} International Voting System. All rights reserved.</span>
      </footer>
    </div>
  );
}
