import React from 'react';
import { Users } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import CandidateCard from '../components/CandidateCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function CandidatesPage({
  electionData,
  currentStatusInfo,
  candidatesList,
  allElections,
  selectedElectionId,
  onSelectElectionId,
  onNavigate
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Candidates"
        description={
          electionData
            ? `Registered candidates for Election #${electionData.id}: ${electionData.name}`
            : 'Select an election to inspect on-chain candidate records.'
        }
        actions={
          <div className="flex items-center space-x-2">
            {allElections.length > 0 && (
              <select
                value={selectedElectionId}
                onChange={(e) => onSelectElectionId(Number(e.target.value))}
                className="gov-input h-9 py-1 pl-3 pr-8 text-xs font-semibold text-[#14243A] max-w-[340px]"
                aria-label="Select election"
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

      {candidatesList.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No candidates registered"
          description="An administrator can register candidates from the Admin Console before the voting window starts."
          action={
            <button type="button" onClick={() => onNavigate('admin')} className="btn-secondary px-4 py-2 rounded-lg text-xs">
              Open Admin Console
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidatesList.map((cand) => (
            <CandidateCard
              key={cand.id}
              candidate={cand}
              showVotes
              actionLabel="Go to ballot"
              onAction={() => onNavigate('vote')}
            />
          ))}
        </div>
      )}
    </div>
  );
}
