import React from 'react';
import { CheckCircle2, Lock, Users, Check, Vote, ExternalLink, X } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmationModal from '../components/ConfirmationModal.jsx';
import EmptyState from '../components/EmptyState.jsx';

function getInitials(name) {
  return (name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function CandidatesVotingPage({
  account,
  electionData,
  currentStatusInfo,
  candidatesList,
  voterEvtBalance,
  userHasVoted,
  isRegisteredVoter,
  kycStatus,
  isRunning,
  selectedCandidate,
  setSelectedCandidate,
  reviewVoteOpen,
  setReviewVoteOpen,
  voteReceipt,
  setVoteReceipt,
  actionLoading,
  onClaimEvt,
  onConfirmVoteSubmit,
  onNavigate
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Candidate Directory & Ballot Portal"
        description={
          electionData
            ? `Election #${electionData.id}: ${electionData.name} • 1 Verified Voter = 1 Non-Transferable EVT = 1 Immutable Vote`
            : 'Select an election session to inspect candidates and cast a verified ballot.'
        }
        actions={
          <div className="flex items-center space-x-2">
            {electionData && <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />}
            <StatusBadge label={`EVT Balance: ${voterEvtBalance}`} tone={voterEvtBalance === 1 ? 'success' : 'slate'} />
            {userHasVoted && <StatusBadge label="Ballot Submitted" tone="navy" />}
            {account && isRegisteredVoter && kycStatus === 2 && voterEvtBalance === 0 && !userHasVoted && electionData && electionData.starttime === 0 && !electionData.cancelled && (
              <button
                type="button"
                onClick={onClaimEvt}
                disabled={actionLoading.length > 0}
                className="btn-primary px-3.5 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                Claim 1 EVT Token
              </button>
            )}
          </div>
        }
      />

      {/* Official Vote Receipt Banner */}
      {voteReceipt && (
        <div className="gov-card p-5 border-2 border-[#18865B] bg-emerald-50/40 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#18865B] text-white flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#12243A]">Official On-Chain Ballot Receipt</h3>
                <p className="text-xs text-[#18865B] font-semibold">
                  Your EVT token was burned and your vote was permanently recorded on Ethereum Sepolia.
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setVoteReceipt(null)} className="text-[#667085] hover:text-[#12243A] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-lg bg-white border border-[#E3E8EF] text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#667085] block">Candidate &amp; Party</span>
              <span className="font-bold text-[#12243A]">{voteReceipt.candidateName} ({voteReceipt.candidateParty})</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#667085] block">Confirmed Block</span>
              <span className="font-mono font-bold text-[#12243A]">#{voteReceipt.blockNumber}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#667085] block">Transaction Explorer</span>
              <a
                href={`https://sepolia.etherscan.io/tx/${voteReceipt.txHash}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono font-semibold text-[#315EAB] hover:underline inline-flex items-center space-x-1"
              >
                <span>{voteReceipt.txHash.slice(0, 14)}...</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Eligibility & Voting Instructions */}
      {(!account || !isRegisteredVoter || kycStatus !== 2) && (
        <div className="gov-card px-4 py-3 border-l-4 border-l-[#C58A27] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Lock className="w-4 h-4 text-[#C58A27] flex-shrink-0" />
            <span>
              {!account
                ? 'Connect your MetaMask wallet and complete Two-Step Identity Verification to claim EVT and vote.'
                : 'Two-Step Identity Verification is required before claiming EVT or casting a ballot.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('kyc')}
            className="btn-primary px-3.5 py-1.5 rounded-lg text-xs cursor-pointer flex-shrink-0"
          >
            Open Identity Verification
          </button>
        </div>
      )}

      {/* Candidate Cards Grid */}
      {candidatesList.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Candidates Registered Yet"
          description="An Electoral Administrator can register candidates in the Admin Console before starting the election."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidatesList.map((cand) => {
            const isSelected = selectedCandidate?.id === cand.id;
            const canSelect = cand.active && isRunning && voterEvtBalance === 1 && !userHasVoted && isRegisteredVoter && kycStatus === 2;
            return (
              <div
                key={cand.id}
                onClick={() => {
                  if (canSelect) setSelectedCandidate(cand);
                }}
                className={`gov-card p-4 space-y-3 transition-all ${canSelect ? 'cursor-pointer' : ''} ${
                  isSelected ? 'ring-2 ring-[#315EAB] border-[#315EAB]' : ''
                } ${!cand.active ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${
                        isSelected ? 'bg-[#315EAB] text-white' : 'bg-[#12243A] text-white'
                      }`}
                    >
                      {getInitials(cand.name)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-[#12243A]">{cand.name}</h3>
                      <p className="text-xs font-semibold text-[#315EAB]">{cand.party}</p>
                    </div>
                  </div>
                  {isSelected ? (
                    <span className="w-6 h-6 rounded-full bg-[#315EAB] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <StatusBadge label={cand.active ? `ID #${cand.id}` : 'Withdrawn'} tone={cand.active ? 'slate' : 'error'} />
                  )}
                </div>

                <div className="p-3 rounded-lg bg-[#F4F6FA] border border-[#E3E8EF] text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#667085]">Age</span>
                    <span className="font-semibold text-[#182536]">{cand.age} yrs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#667085]">Wallet</span>
                    <span className="font-mono text-[11px] text-[#182536]">
                      {cand.candidateAddress ? `${cand.candidateAddress.slice(0, 6)}...${cand.candidateAddress.slice(-4)}` : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-[#E3E8EF]">
                    <span className="text-[#667085]">On-Chain Votes</span>
                    <span className="font-bold tabular-nums text-[#12243A]">{cand.votes}</span>
                  </div>
                </div>

                {canSelect && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCandidate(cand);
                      setReviewVoteOpen(true);
                    }}
                    className={`w-full py-2 rounded-lg text-xs font-bold cursor-pointer ${
                      isSelected ? 'btn-primary' : 'btn-secondary'
                    }`}
                  >
                    {isSelected ? 'Review & Cast Vote' : 'Select Candidate'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Ballot Confirmation Modal */}
      <ConfirmationModal
        open={Boolean(reviewVoteOpen && selectedCandidate)}
        title="Review & Confirm Official Ballot"
        description="Once signed in MetaMask, your EVT token is burned and your vote is permanently recorded on Ethereum Sepolia."
        confirmLabel="Confirm & Sign Vote"
        loading={actionLoading.includes('Cast Ballot')}
        onConfirm={onConfirmVoteSubmit}
        onCancel={() => setReviewVoteOpen(false)}
      >
        {selectedCandidate && (
          <div className="p-3.5 rounded-lg bg-[#F4F6FA] border border-[#E3E8EF] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#667085]">Election Session</span>
              <span className="font-bold text-[#12243A]">#{electionData?.id} — {electionData?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Selected Candidate</span>
              <span className="font-bold text-[#315EAB]">{selectedCandidate.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Affiliation / Party</span>
              <span className="font-semibold text-[#182536]">{selectedCandidate.party}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Token Burn</span>
              <span className="font-semibold text-[#C74B50]">1 EVT (Irreversible)</span>
            </div>
          </div>
        )}
      </ConfirmationModal>
    </div>
  );
}
