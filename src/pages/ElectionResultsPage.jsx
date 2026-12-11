import React from 'react';
import { Award, BarChart3, ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatCard from '../components/StatCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { CONTRACT_ADDRESS } from '../contracts/contractConfig.js';

export default function ElectionResultsPage({
  electionCount,
  allElections,
  selectedElectionId,
  onSelectElectionId,
  electionData,
  currentStatusInfo,
  candidatesList,
  winnersList,
  totalVotesInSelected,
  isEnded,
  isAdmin,
  actionLoading,
  onCalculateWinner
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Official Election Results"
        description={
          electionData
            ? `Verifiable vote totals and winner certification for #${electionData.id} — ${electionData.name}`
            : 'Select an election session to inspect official results.'
        }
        actions={
          <div className="flex items-center space-x-2">
            {electionCount > 0 && (
              <select
                value={selectedElectionId}
                onChange={(e) => onSelectElectionId(Number(e.target.value))}
                className="gov-input h-9 py-1 pl-3 pr-7 text-xs font-semibold text-[#12243A] max-w-[260px] truncate"
                aria-label="Select Election for Results"
              >
                {allElections.map((el) => (
                  <option key={el.id} value={el.id}>
                    #{el.id} — {el.name}
                  </option>
                ))}
              </select>
            )}
            {electionData && <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />}
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Votes Cast" value={totalVotesInSelected} sublabel="On-Chain" icon={BarChart3} />
        <StatCard label="Active Candidates" value={electionData?.activecandidates || 0} sublabel={`of ${electionData?.totalcandidates || 0} total`} />
        <StatCard
          label="Certification Status"
          value={electionData?.resultdeclared ? 'Certified' : 'Pending'}
          sublabel={electionData?.resultdeclared ? `${winnersList.length} Winner(s)` : 'On-Chain'}
          valueColor={electionData?.resultdeclared ? 'text-[#18865B]' : 'text-[#C58A27]'}
        />
      </div>

      {/* Certified Winner Banner (ONLY when resultdeclared === true on-chain) */}
      {electionData?.resultdeclared ? (
        <div className="gov-card p-5 border-2 border-[#C58A27] bg-amber-50/30 space-y-3">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-[#C58A27]" />
            <h2 className="text-sm font-bold text-[#12243A]">Official Certified Winner(s)</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {winnersList.map((w) => (
              <div key={w.candidateId} className="p-3.5 rounded-lg bg-white border border-[#C58A27]/40 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-[#12243A]">{w.name}</div>
                  <div className="text-xs text-[#315EAB] font-semibold">{w.party}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold tabular-nums text-[#12243A]">{w.votes}</div>
                  <div className="text-[10px] uppercase font-bold text-[#667085]">Votes</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="gov-card px-4 py-3 text-xs text-[#667085] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            {electionData && isEnded && !electionData.paused && !electionData.cancelled
              ? 'Voting window has ended. Official winner certification can be executed on-chain.'
              : 'Official winner certification is locked until the election window concludes.'}
          </span>
          {electionData && isEnded && !electionData.paused && !electionData.cancelled && isAdmin && (
            <button
              type="button"
              onClick={onCalculateWinner}
              disabled={actionLoading.length > 0}
              className="btn-primary px-3.5 py-1.5 rounded-lg text-xs cursor-pointer flex-shrink-0"
            >
              Certify Winner Now
            </button>
          )}
        </div>
      )}

      {/* Horizontal Bar Distribution + Blockchain Reference */}
      {candidatesList.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No Tally Data Available"
          description="No candidates or vote tallies are recorded for this election yet."
        />
      ) : (
        <div className="gov-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-3">
            <h2 className="text-sm font-bold text-[#12243A]">Candidate Vote Distribution</h2>
            <a
              href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 text-xs font-semibold text-[#315EAB] hover:underline"
            >
              <span>Verify Contract Tallies</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="space-y-3.5">
            {candidatesList.map((c) => {
              const pct = totalVotesInSelected > 0 ? Math.round((c.votes / totalVotesInSelected) * 100) : 0;
              return (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-[#12243A]">
                      {c.name} <span className="font-normal text-[#667085]">({c.party})</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[#315EAB]">
                      {c.votes} votes ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#F4F6FA] rounded-full overflow-hidden border border-[#E3E8EF]">
                    <div className="h-full bg-[#315EAB] transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
