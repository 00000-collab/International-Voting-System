import React from 'react';
import { Vote, Radio, UserCheck, CheckCircle2, FileCheck2, HandCoins, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';

export default function OverviewPage({
  initialLoading,
  account,
  isAdmin,
  isVerifier,
  isRegisteredVoter,
  kycStatus,
  voterEvtBalance,
  userHasVoted,
  electionCount,
  activeElectionsCount,
  verifiedVoterCount,
  totalVotesInSelected,
  allElections,
  selectedElectionId,
  onSelectElectionId,
  electionData,
  currentStatusInfo,
  candidatesList,
  eventLogs,
  actionLoading,
  onClaimEvt,
  onNavigate,
  isRunning,
  isPaused,
  isCancelled,
  isEnded,
  minutesLeft,
  secondsLeft
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Election Overview"
        description="Executive governance summary, active session telemetry, and recent Sepolia contract activity."
        actions={
          electionCount > 0 && (
            <select
              value={selectedElectionId}
              onChange={(e) => onSelectElectionId(Number(e.target.value))}
              className="gov-input h-9 py-1 pl-3 pr-8 text-xs font-semibold text-[#14243A] max-w-[340px]"
              aria-label="Select Active Election"
            >
              {allElections.map((el) => (
                <option key={el.id} value={el.id}>
                  #{el.id} — {el.name}
                </option>
              ))}
            </select>
          )
        }
      />

      {/* Role & Identity Status Strip */}
      <div className="gov-card px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#718096] mr-1">Identity Status:</span>
          {!account ? (
            <span className="text-xs font-medium text-[#718096]">Connect MetaMask to view voter, verifier, or admin privileges.</span>
          ) : (
            <>
              {isAdmin && <StatusBadge label="Electoral Administrator" tone="navy" />}
              {isVerifier && <StatusBadge label="Authorized Verifier" tone="royal" />}
              {isRegisteredVoter && kycStatus === 2 ? (
                <StatusBadge label="2-Step Verified Voter" tone="success" />
              ) : kycStatus === 1 ? (
                <StatusBadge label="KYC Step 1 Pending" tone="warning" />
              ) : kycStatus === 3 ? (
                <StatusBadge label="KYC Rejected" tone="error" />
              ) : (
                <StatusBadge label="Unverified Citizen" tone="slate" />
              )}
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {(!isRegisteredVoter || kycStatus !== 2) && (
            <button
              type="button"
              onClick={() => onNavigate('kyc')}
              className="btn-primary px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Complete KYC</span>
            </button>
          )}
          {account && isRegisteredVoter && kycStatus === 2 && voterEvtBalance === 0 && !userHasVoted && electionData && electionData.starttime === 0 && !electionData.cancelled && (
            <button
              type="button"
              onClick={onClaimEvt}
              disabled={actionLoading.length > 0}
              className="btn-navy px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <HandCoins className="w-3.5 h-3.5" />
              <span>Claim 1 EVT</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('vote')}
            className="btn-secondary px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1 cursor-pointer"
          >
            <span>Cast Your Vote</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      {initialLoading ? (
        <LoadingState rows={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Elections" value={electionCount} sublabel="On-Chain" icon={Vote} />
          <StatCard label="Active Elections" value={activeElectionsCount} sublabel="Live" icon={Radio} valueColor="text-[#198754]" />
          <StatCard label="Verified Voters" value={verifiedVoterCount} sublabel="2-Step KYC" icon={UserCheck} />
          <StatCard label="Votes Cast" value={totalVotesInSelected} sublabel={electionData ? `Election #${electionData.id}` : 'Selected'} icon={CheckCircle2} valueColor="text-[#17847C]" />
        </div>
      )}

      {/* Balanced 2-Column Enterprise Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Candidate Vote Distribution */}
        <div className="lg:col-span-7 gov-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-3">
            <div>
              <h2 className="text-sm font-bold text-[#14243A]">
                {electionData ? `#${electionData.id} — ${electionData.name}` : 'Candidate Vote Distribution'}
              </h2>
              <p className="text-[11px] text-[#718096]">
                {electionData
                  ? `${electionData.activecandidates} active candidates • ${
                      isCancelled ? 'Cancelled' : isPaused ? 'Paused' : isRunning ? `${minutesLeft}m ${String(secondsLeft).padStart(2, '0')}s remaining` : isEnded ? 'Voting Ended' : 'Scheduled'
                    }`
                  : 'Select an election session'}
              </p>
            </div>
            {electionData && <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />}
          </div>

          {candidatesList.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#718096]">No candidates registered for the selected election yet.</div>
          ) : (
            <div className="space-y-3">
              {candidatesList.slice(0, 5).map((c) => {
                const pct = totalVotesInSelected > 0 ? Math.round((c.votes / totalVotesInSelected) * 100) : 0;
                return (
                  <div key={c.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#182638] truncate">
                        {c.name} <span className="text-[#718096] font-normal">({c.party})</span>
                      </span>
                      <span className="font-mono font-bold tabular-nums text-[#17847C] flex-shrink-0">
                        {c.votes} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#F5F6F8] rounded-full overflow-hidden border border-[#E3E8EF]">
                      <div className="h-full bg-[#17847C] transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Recent Blockchain Activity */}
        <div className="lg:col-span-5 gov-card p-5 space-y-3 flex flex-col">
          <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-3">
            <h2 className="text-sm font-bold text-[#14243A]">Recent Blockchain Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-xs font-semibold text-[#17847C] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          {eventLogs.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#718096] my-auto">
              Listening to Sepolia contract events...
            </div>
          ) : (
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {eventLogs.slice(0, 5).map((ev) => (
                <div key={ev.id} className="p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF] text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#17847C] text-[10px]">{ev.name}</span>
                    <span className="text-[10px] text-[#718096]">{ev.time}</span>
                  </div>
                  <p className="text-[#182638] mt-0.5 leading-snug">{ev.data}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
