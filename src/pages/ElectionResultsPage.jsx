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
                className="gov-input h-9 py-1 pl-3 pr-8 text-xs font-semibold text-[#14243A] max-w-[340px]"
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
          valueColor={electionData?.resultdeclared ? 'text-[#198754]' : 'text-[#D69E36]'}
        />
      </div>

      {/* Certified Winner Banner (ONLY when resultdeclared === true on-chain) */}
      {electionData?.resultdeclared ? (
        <div className="gov-card p-5 border-2 border-[#D69E36] bg-amber-50/30 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-[#D69E36]" />
              <h2 className="text-sm font-bold text-[#14243A]">
                {winnersList.length > 1 ? 'Official Certified Tie — Joint Winners' : 'Official Certified Winner'}
              </h2>
            </div>
            {winnersList.length > 1 && <StatusBadge label={`Tie (${winnersList.length} Candidates)`} tone="gold" />}
          </div>
          {winnersList.length === 0 ? (
            <p className="text-xs text-[#718096]">
              Results were certified on-chain with 0 votes cast. No winner was recorded.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {winnersList.map((w) => (
                <div key={w.candidateId} className="p-3.5 rounded-lg bg-white border border-[#D69E36]/40 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-[#14243A]">{w.name}</div>
                    <div className="text-xs text-[#17847C] font-semibold">{w.party}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-extrabold tabular-nums text-[#14243A]">{w.votes}</div>
                    <div className="text-[10px] uppercase font-bold text-[#718096]">Votes</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="gov-card px-4 py-3 text-xs text-[#718096] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
            <h2 className="text-sm font-bold text-[#14243A]">Candidate Vote Distribution</h2>
            <a
              href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 text-xs font-semibold text-[#17847C] hover:underline"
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
                    <span className="font-bold text-[#14243A]">
                      {c.name} <span className="font-normal text-[#718096]">({c.party})</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[#17847C]">
                      {c.votes} votes ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#F5F6F8] rounded-full overflow-hidden border border-[#E3E8EF]">
                    <div className="h-full bg-[#17847C] transition-all duration-500" style={{ width: `${pct}%` }} />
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
