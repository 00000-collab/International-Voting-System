import React from 'react';
import {
  ShieldCheck,
  Link2,
  Vote,
  UserCheck,
  Scale,
  ArrowRight,
  Landmark,
  FileSearch,
  Lock
} from 'lucide-react';

const STEPS = [
  { icon: Link2, title: 'Connect wallet', desc: 'Use MetaMask on Ethereum Sepolia to identify your account.' },
  { icon: UserCheck, title: 'Complete registration', desc: 'Submit identity verification and wait for authorized verifier approval.' },
  { icon: Vote, title: 'Claim EVT and vote', desc: 'Claim one non-transferable EVT token, then cast a single on-chain ballot.' },
  { icon: FileSearch, title: 'Verify on Sepolia', desc: 'Review transaction hashes, events, and certified results on the public explorer.' }
];

export default function HomePage({ onNavigate, onConnectWallet, account }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <section className="gov-card overflow-hidden">
        <div className="relative min-h-[300px] sm:min-h-[320px] lg:min-h-[340px] flex flex-col justify-end">
          <img
            src="/images/hero-global-governance.jpg"
            alt="Institutional assembly hall representing transparent international governance"
            className="absolute inset-0 w-full h-full object-cover block"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14243A] via-[#14243A]/65 to-[#14243A]/20" />
          <div className="relative z-10 flex flex-col justify-end p-5 sm:p-8 text-white">
            <div className="inline-flex items-center space-x-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D5B875] mb-2">
              <Scale className="w-3.5 h-3.5" />
              <span>Global Institutional Democracy</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight max-w-3xl">
              International Governance Voting System
            </h1>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm text-slate-200 leading-relaxed">
              A professional election platform for verified voters, authorized verifiers, and administrators.
              Ballots are recorded on the Ethereum Sepolia testnet through the existing deployed smart contract.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {!account ? (
                <button
                  type="button"
                  onClick={onConnectWallet}
                  className="btn-navy px-4 py-2.5 rounded-lg text-xs cursor-pointer"
                >
                  Connect Wallet
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('overview')}
                  className="btn-navy px-4 py-2.5 rounded-lg text-xs cursor-pointer"
                >
                  Open Overview
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('elections')}
                className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-white/10 border border-white/25 text-white hover:bg-white/20 cursor-pointer"
              >
                Explore Elections
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="gov-card p-5 space-y-2">
          <Landmark className="w-5 h-5 text-[#17847C]" />
          <h2 className="text-sm font-bold text-[#14243A]">Institutional process</h2>
          <p className="text-xs text-[#718096] leading-relaxed">
            Registration, eligibility, candidate selection and voting follow the rules already encoded in the contract.
            This interface does not invent extra election authority or certifications.
          </p>
        </div>
        <div className="gov-card p-5 space-y-2">
          <Lock className="w-5 h-5 text-[#17847C]" />
          <h2 className="text-sm font-bold text-[#14243A]">Security and accountability</h2>
          <p className="text-xs text-[#718096] leading-relaxed">
            Duplicate voter and candidate registration is blocked on-chain. One EVT token is burned per vote.
            Administrators can pause, resume, extend, or cancel sessions according to existing contract permissions.
          </p>
        </div>
        <div className="gov-card p-5 space-y-2">
          <ShieldCheck className="w-5 h-5 text-[#17847C]" />
          <h2 className="text-sm font-bold text-[#14243A]">Blockchain transparency</h2>
          <p className="text-xs text-[#718096] leading-relaxed">
            Election events, vote receipts and result certification are public Sepolia records. Explorer links are shown
            whenever a transaction hash is available.
          </p>
        </div>
      </section>

      <section className="gov-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#14243A]">How voting works</h2>
          <p className="text-xs text-[#718096] mt-1">Four steps, using the existing Sepolia contract functions.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="p-4 rounded-xl border border-[#E3E8EF] bg-[#F5F6F8]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold tracking-widest text-[#D5B875]">STEP {idx + 1}</span>
                  <Icon className="w-4 h-4 text-[#17847C]" />
                </div>
                <h3 className="text-sm font-bold text-[#14243A]">{step.title}</h3>
                <p className="text-xs text-[#718096] mt-1 leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 gov-card p-5">
        <div>
          <h2 className="text-sm font-bold text-[#14243A]">Ready to participate?</h2>
          <p className="text-xs text-[#718096]">Open voter registration or inspect the current election session.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onNavigate('kyc')} className="btn-primary px-4 py-2 rounded-lg text-xs cursor-pointer">
            Voter Registration
          </button>
          <button
            type="button"
            onClick={() => onNavigate('vote')}
            className="btn-secondary px-4 py-2 rounded-lg text-xs cursor-pointer inline-flex items-center space-x-1"
          >
            <span>Cast Your Vote</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      <footer className="pt-2 pb-4 border-t border-[#E3E8EF] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#718096]">
        <span className="font-semibold text-[#14243A]">International Governance Voting System</span>
        <span>Sepolia testnet DApp. No institutional affiliation is claimed.</span>
        <span>&copy; {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
