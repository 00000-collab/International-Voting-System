import React from 'react';
import { Check, Lock, Wallet, UserCheck, ShieldCheck, Vote, ExternalLink, X } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import CandidateCard from '../components/CandidateCard.jsx';
import ConfirmationModal from '../components/ConfirmationModal.jsx';
import TransactionModal from '../components/TransactionModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { SEPOLIA_CHAIN_ID } from '../contracts/contractConfig.js';

export default function CastVotePage({
  account,
  chainId,
  allElections = [],
  selectedElectionId,
  onSelectElectionId,
  electionData,
  currentStatusInfo,
  candidatesList,
  voterEvtBalance,
  userHasVoted,
  isRegisteredVoter,
  kycStatus,
  isRunning,
  minutesLeft = 0,
  secondsLeft = 0,
  selectedCandidate,
  setSelectedCandidate,
  reviewVoteOpen,
  setReviewVoteOpen,
  voteReceipt,
  setVoteReceipt,
  voteTxHash,
  voteTxStatus,
  voteTxError = '',
  setVoteTxStatus,
  actionLoading,
  onClaimEvt,
  onConfirmVoteSubmit,
  onConnectWallet,
  onSwitchSepolia,
  onNavigate
}) {
  const onSepolia = Boolean(account && chainId === SEPOLIA_CHAIN_ID);
  const kycComplete = isRegisteredVoter && kycStatus === 2;
  const eligible = Boolean(account && onSepolia && kycComplete && isRunning && voterEvtBalance === 1 && !userHasVoted);
  const activeCandidates = candidatesList.filter((c) => c.active);
  const voteBusy = actionLoading.includes('Cast Ballot') || voteTxStatus === 'pending';

  const steps = [
    { ok: Boolean(account), label: 'Wallet connected', fail: 'Connect MetaMask.' },
    { ok: onSepolia, label: 'Sepolia network', fail: 'Switch to Ethereum Sepolia (11155111).' },
    { ok: kycComplete, label: 'Voter registered and verified', fail: 'Complete two-step identity verification.' },
    { ok: Boolean(electionData) && !electionData.cancelled, label: 'Election loaded', fail: 'No election is available.' },
    { ok: Boolean(isRunning), label: 'Election is active', fail: 'Voting is not open for this session.' },
    { ok: voterEvtBalance === 1, label: 'EVT ballot token held', fail: 'Claim 1 EVT before the election starts, or wait for issuance.' },
    { ok: !userHasVoted, label: 'No prior ballot', fail: 'This wallet has already voted in this election.' },
    { ok: activeCandidates.length > 0, label: 'Candidates available', fail: 'No active candidates are listed.' }
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Cast Your Vote"
        description="A guided ballot using the existing contract vote() function. Success is shown only after a confirmed Sepolia receipt."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {allElections.length > 0 && onSelectElectionId && (
              <select
                value={selectedElectionId}
                onChange={(e) => onSelectElectionId(Number(e.target.value))}
                className="gov-input h-9 py-1 pl-3 pr-8 text-xs font-semibold text-[#14243A] max-w-[320px]"
                aria-label="Select Election for Ballot"
              >
                {allElections.map((el) => (
                  <option key={el.id} value={el.id}>
                    #{el.id} — {el.name}
                  </option>
                ))}
              </select>
            )}
            {electionData && <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />}
            {isRunning && (
              <StatusBadge label={`${minutesLeft}m ${String(secondsLeft).padStart(2, '0')}s left`} tone="success" />
            )}
            <StatusBadge label={`EVT ${voterEvtBalance}`} tone={voterEvtBalance === 1 ? 'success' : 'slate'} />
            {userHasVoted && <StatusBadge label="Ballot recorded" tone="navy" />}
          </div>
        }
      />

      {voteReceipt && (
        <div className="gov-card p-5 border-2 border-[#198754] bg-emerald-50/40 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#14243A]">On-chain ballot confirmed</h3>
              <p className="text-xs text-[#198754] font-semibold">
                Your EVT was burned and the vote was recorded. This is not a simulated result.
              </p>
            </div>
            <button type="button" onClick={() => setVoteReceipt(null)} className="text-[#718096]" aria-label="Dismiss receipt">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-lg bg-white border border-[#E3E8EF] text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#718096] block">Candidate</span>
              <span className="font-bold text-[#14243A]">{voteReceipt.candidateName} ({voteReceipt.candidateParty})</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#718096] block">Block</span>
              <span className="font-mono font-bold text-[#14243A]">#{voteReceipt.blockNumber}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#718096] block">Transaction</span>
              <a
                href={`https://sepolia.etherscan.io/tx/${voteReceipt.txHash}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono font-semibold text-[#17847C] hover:underline inline-flex items-center space-x-1"
              >
                <span>{voteReceipt.txHash.slice(0, 14)}...</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 gov-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2">Eligibility checks</h2>
          <ol className="space-y-2">
            {steps.map((step, idx) => (
              <li key={step.label} className="flex items-start space-x-2 text-xs">
                <span
                  className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                    step.ok ? 'bg-[#198754] text-white' : 'bg-[#F5F6F8] text-[#718096] border border-[#E3E8EF]'
                  }`}
                >
                  {step.ok ? <Check className="w-3 h-3" /> : idx + 1}
                </span>
                <span>
                  <span className="font-semibold text-[#182638]">{step.label}</span>
                  {!step.ok && <span className="block text-[#718096]">{step.fail}</span>}
                </span>
              </li>
            ))}
          </ol>

          {!account && (
            <button type="button" onClick={onConnectWallet} className="w-full btn-primary py-2 rounded-lg text-xs inline-flex items-center justify-center space-x-1.5">
              <Wallet className="w-3.5 h-3.5" />
              <span>Connect Wallet</span>
            </button>
          )}
          {account && !onSepolia && (
            <button type="button" onClick={onSwitchSepolia} className="w-full btn-secondary py-2 rounded-lg text-xs">
              Switch to Sepolia
            </button>
          )}
          {account && onSepolia && !kycComplete && (
            <button type="button" onClick={() => onNavigate('kyc')} className="w-full btn-navy py-2 rounded-lg text-xs inline-flex items-center justify-center space-x-1.5">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Open Voter Registration</span>
            </button>
          )}
          {account && kycComplete && voterEvtBalance === 0 && !userHasVoted && electionData && electionData.starttime === 0 && !electionData.cancelled && (
            <button
              type="button"
              onClick={onClaimEvt}
              disabled={actionLoading.length > 0}
              className="w-full btn-primary py-2 rounded-lg text-xs"
            >
              Claim 1 EVT Token
            </button>
          )}
        </div>

        <div className="lg:col-span-8 space-y-4">
          {electionData ? (
            <div className="gov-card p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[10px] uppercase font-bold text-[#718096]">Active election</div>
                <div className="font-bold text-[#14243A]">#{electionData.id} — {electionData.name}</div>
              </div>
              <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />
            </div>
          ) : (
            <ErrorState
              title="No election selected"
              description="Load an election from the Elections page first."
              action={
                <button type="button" onClick={() => onNavigate('elections')} className="btn-secondary px-4 py-2 rounded-lg text-xs">
                  Browse elections
                </button>
              }
            />
          )}

          {!eligible && account && (
            <div className="gov-card px-4 py-3 border-l-4 border-l-[#D69E36] text-xs flex items-start space-x-2">
              <Lock className="w-4 h-4 text-[#D69E36] mt-0.5 flex-shrink-0" />
              <span>
                Candidate selection stays locked until wallet, network, registration, EVT balance and an active election
                all match the contract rules.
              </span>
            </div>
          )}

          {activeCandidates.length === 0 ? (
            <EmptyState
              icon={Vote}
              title="No candidates to select"
              description="Wait for an administrator to register active candidates."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeCandidates.map((cand) => (
                <CandidateCard
                  key={cand.id}
                  candidate={cand}
                  selected={selectedCandidate?.id === cand.id}
                  selectable={eligible}
                  showVotes={false}
                  onSelect={eligible ? setSelectedCandidate : undefined}
                  actionLabel={eligible ? (selectedCandidate?.id === cand.id ? 'Review ballot' : 'Select candidate') : undefined}
                  onAction={
                    eligible
                      ? (c) => {
                          setSelectedCandidate(c);
                          setReviewVoteOpen(true);
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          )}

          {selectedCandidate && eligible && (
            <div className="gov-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs">
                <div className="text-[10px] uppercase font-bold text-[#718096]">Selected candidate</div>
                <div className="font-bold text-[#14243A]">{selectedCandidate.name} · {selectedCandidate.party}</div>
              </div>
              <button
                type="button"
                onClick={() => setReviewVoteOpen(true)}
                className="btn-navy px-4 py-2 rounded-lg text-xs cursor-pointer inline-flex items-center space-x-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Review and confirm</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        open={Boolean(reviewVoteOpen && selectedCandidate)}
        title="Confirm official ballot"
        description="This calls the existing contract vote(electionId, candidateId). After you sign in MetaMask, 1 EVT is burned and the vote is permanent."
        confirmLabel="Sign and submit vote"
        loading={voteBusy}
        onConfirm={onConfirmVoteSubmit}
        onCancel={() => setReviewVoteOpen(false)}
      >
        {selectedCandidate && (
          <div className="p-3.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF] space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-[#718096]">Election</span>
              <span className="font-bold text-[#14243A] text-right">#{electionData?.id} — {electionData?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#718096]">Candidate</span>
              <span className="font-bold text-[#17847C]">{selectedCandidate.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#718096]">Affiliation</span>
              <span className="font-semibold text-[#182638]">{selectedCandidate.party}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#718096]">Token burn</span>
              <span className="font-semibold text-[#C74646]">1 EVT (irreversible)</span>
            </div>
          </div>
        )}
      </ConfirmationModal>

      <TransactionModal
        open={Boolean(voteTxStatus === 'pending' || voteTxStatus === 'error')}
        status={voteTxStatus || 'pending'}
        title={voteTxStatus === 'error' ? 'Transaction failed' : 'Awaiting Sepolia confirmation'}
        description={
          voteTxStatus === 'error'
            ? voteTxError || 'The vote was not recorded. Check the wallet rejection, gas, or contract revert reason.'
            : 'Please confirm in MetaMask and wait. Success will appear only after the Sepolia transaction receipt is confirmed.'
        }
        txHash={voteTxHash}
        onClose={() => setVoteTxStatus('')}
      />
    </div>
  );
}
