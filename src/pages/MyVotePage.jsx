import React from 'react';
import { ExternalLink, FileCheck2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function MyVotePage({
  account,
  isRegisteredVoter,
  kycStatus,
  voterEvtBalance,
  userHasVoted,
  electionData,
  currentStatusInfo,
  voteReceipt,
  eventLogs = [],
  onConnectWallet,
  onNavigate
}) {
  const kycLabel =
    kycStatus === 2
      ? 'Verified'
      : kycStatus === 1
      ? 'Pending verifier'
      : kycStatus === 3
      ? 'Rejected'
      : 'Not submitted';

  const onChainVoteLog =
    !voteReceipt && account && userHasVoted && electionData
      ? eventLogs.find(
          (ev) =>
            ev.name === 'votecasted' &&
            ev.electionId === electionData.id &&
            ev.voter &&
            ev.voter.toLowerCase() === account.toLowerCase()
        )
      : null;

  return (
    <div className="space-y-4">
      <PageHeader
        title="My Vote"
        description="Your registration, eligibility and ballot status for the selected election. Candidate choice is shown only when a confirmed receipt exists in this session."
      />

      {!account ? (
        <EmptyState
          icon={FileCheck2}
          title="Wallet not connected"
          description="Connect MetaMask to load your on-chain voter status."
          action={
            <button type="button" onClick={onConnectWallet} className="btn-primary px-4 py-2 rounded-lg text-xs cursor-pointer">
              Connect Wallet
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="gov-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2">Voter status</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
                <span className="text-[#718096]">Registration</span>
                <StatusBadge label={isRegisteredVoter ? 'Registered' : 'Not registered'} tone={isRegisteredVoter ? 'success' : 'slate'} />
              </div>
              <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
                <span className="text-[#718096]">KYC</span>
                <StatusBadge
                  label={kycLabel}
                  tone={kycStatus === 2 ? 'success' : kycStatus === 3 ? 'error' : kycStatus === 1 ? 'warning' : 'slate'}
                />
              </div>
              <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
                <span className="text-[#718096]">EVT balance</span>
                <span className="font-mono font-bold text-[#14243A]">{voterEvtBalance}</span>
              </div>
              <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
                <span className="text-[#718096]">Has voted</span>
                <StatusBadge label={userHasVoted ? 'Yes' : 'No'} tone={userHasVoted ? 'navy' : 'slate'} />
              </div>
            </div>
          </div>

          <div className="gov-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2">Election</h2>
            {electionData ? (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
                  <span className="text-[#718096]">Session</span>
                  <span className="font-bold text-[#14243A] text-right">#{electionData.id} — {electionData.name}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
                  <span className="text-[#718096]">Status</span>
                  <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#718096]">No election selected.</p>
            )}
            {!userHasVoted && (
              <button type="button" onClick={() => onNavigate('vote')} className="btn-navy px-4 py-2 rounded-lg text-xs">
                Go to ballot
              </button>
            )}
          </div>
        </div>
      )}

      {voteReceipt && (
        <div className="gov-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#14243A]">Confirmed ballot receipt</h2>
          <p className="text-xs text-[#718096]">
            The deployed contract does not expose which candidate a voter selected after the vote. This receipt is the
            confirmed transaction from the current browser session.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <div className="text-[10px] uppercase font-bold text-[#718096]">Candidate</div>
              <div className="font-bold text-[#14243A]">{voteReceipt.candidateName} ({voteReceipt.candidateParty})</div>
            </div>
            <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <div className="text-[10px] uppercase font-bold text-[#718096]">Transaction</div>
              <a
                href={`https://sepolia.etherscan.io/tx/${voteReceipt.txHash}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono font-semibold text-[#17847C] hover:underline inline-flex items-center space-x-1"
              >
                <span>{voteReceipt.txHash.slice(0, 18)}...</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {!voteReceipt && onChainVoteLog && (
        <div className="gov-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#14243A]">On-Chain Ballot Transaction</h2>
          <p className="text-xs text-[#718096]">
            Your ballot for Election #{electionData?.id} is confirmed on Sepolia.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <div className="text-[10px] uppercase font-bold text-[#718096]">Block Number</div>
              <div className="font-mono font-bold text-[#14243A]">#{onChainVoteLog.blockNumber || 'Confirmed'}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <div className="text-[10px] uppercase font-bold text-[#718096]">Transaction</div>
              {onChainVoteLog.txHash ? (
                <a
                  href={`https://sepolia.etherscan.io/tx/${onChainVoteLog.txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono font-semibold text-[#17847C] hover:underline inline-flex items-center space-x-1"
                >
                  <span>{onChainVoteLog.txHash.slice(0, 18)}...</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-[#718096]">Confirmed</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
