import React from 'react';
import { Check } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

function getInitials(name) {
  return (name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function CandidateCard({
  candidate,
  selected = false,
  selectable = false,
  showVotes = true,
  onSelect,
  actionLabel,
  onAction
}) {
  if (!candidate) return null;

  return (
    <div
      onClick={() => {
        if (selectable && onSelect) onSelect(candidate);
      }}
      className={`gov-card p-4 space-y-3 transition-all ${selectable ? 'cursor-pointer' : ''} ${
        selected ? 'ring-2 ring-[#17847C] border-[#17847C]' : ''
      } ${!candidate.active ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center space-x-3 min-w-0">
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
              selected ? 'bg-[#17847C] text-white' : 'bg-[#14243A] text-white'
            }`}
          >
            {getInitials(candidate.name)}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-[#14243A] truncate">{candidate.name}</h3>
            <p className="text-xs font-semibold text-[#17847C] truncate">{candidate.party}</p>
          </div>
        </div>
        {selected ? (
          <span className="w-6 h-6 rounded-full bg-[#17847C] text-white flex items-center justify-center flex-shrink-0">
            <Check className="w-3.5 h-3.5" />
          </span>
        ) : (
          <StatusBadge label={candidate.active ? `ID #${candidate.id}` : 'Withdrawn'} tone={candidate.active ? 'slate' : 'error'} />
        )}
      </div>

      <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF] text-xs space-y-1">
        <div className="flex justify-between">
          <span className="text-[#718096]">Age</span>
          <span className="font-semibold text-[#182638]">{candidate.age} yrs</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#718096]">Wallet</span>
          <span className="font-mono text-[11px] text-[#182638]">
            {candidate.candidateAddress
              ? `${candidate.candidateAddress.slice(0, 6)}...${candidate.candidateAddress.slice(-4)}`
              : 'N/A'}
          </span>
        </div>
        {showVotes && (
          <div className="flex justify-between pt-1 border-t border-[#E3E8EF]">
            <span className="text-[#718096]">On-Chain Votes</span>
            <span className="font-bold tabular-nums text-[#14243A]">{candidate.votes}</span>
          </div>
        )}
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAction(candidate);
          }}
          className={`w-full py-2 rounded-lg text-xs font-bold cursor-pointer ${selected ? 'btn-navy' : 'btn-secondary'}`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
