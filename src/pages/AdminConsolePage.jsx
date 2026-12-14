import React, { useState } from 'react';
import { Lock, Play, Pause, RotateCcw, Ban, Award, Clock, UserCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmationModal from '../components/ConfirmationModal.jsx';

export default function AdminConsolePage({
  isAdmin,
  electionCount,
  allElections = [],
  selectedElectionId,
  onSelectElectionId,
  electionData,
  currentStatusInfo,
  candidatesList = [],
  isEnded,
  actionLoading,
  newElectionName,
  setNewElectionName,
  extendMinutes,
  setExtendMinutes,
  newCandidateName,
  setNewCandidateName,
  newCandidateParty,
  setNewCandidateParty,
  newCandidateAge,
  setNewCandidateAge,
  newCandidateAddress,
  setNewCandidateAddress,
  withdrawCandidateId,
  setWithdrawCandidateId,
  newVerifierAddr,
  setNewVerifierAddr,
  removeVerifierAddr,
  setRemoveVerifierAddr,
  issueEvtVoterAddr,
  setIssueEvtVoterAddr,
  onCreateElection,
  onStartElection,
  onPauseElection,
  onResumeElection,
  onCancelElection,
  onExtendElection,
  onCalculateWinner,
  onAddCandidate,
  onWithdrawCandidate,
  onAddVerifier,
  onRemoveVerifier,
  onIssueEvt,
  onNavigate
}) {
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  if (!isAdmin) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Institutional Administration"
          description="Role-gated governance controls for elections, candidates, verifiers, and certification."
        />
        <div className="gov-card p-8 text-center space-y-3 max-w-xl mx-auto">
          <Lock className="w-8 h-8 text-[#D69E36] mx-auto" />
          <h2 className="text-base font-bold text-[#14243A]">Administrator Authorization Required</h2>
          <p className="text-xs text-[#718096]">
            Administrative lifecycle actions are strictly restricted on-chain to the Electoral Administrator wallet. Connect the authorized Admin wallet in MetaMask to unlock this workspace.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Institutional Administration"
        description="Manage election lifecycle, candidate registrations, verifier authorizations, and EVT issuance."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {allElections.length > 0 && onSelectElectionId && (
              <select
                value={selectedElectionId}
                onChange={(e) => onSelectElectionId(Number(e.target.value))}
                className="gov-input h-9 py-1 pl-3 pr-7 text-xs font-semibold text-[#14243A] max-w-[230px] truncate"
                aria-label="Select Election to Manage"
              >
                {allElections.map((el) => (
                  <option key={el.id} value={el.id}>
                    #{el.id} — {el.name}
                  </option>
                ))}
              </select>
            )}
            {electionData && currentStatusInfo && (
              <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />
            )}
            <StatusBadge label="Admin Authorized" tone="success" />
            <button
              type="button"
              onClick={() => onNavigate('kyc')}
              className="btn-secondary px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#17847C]" />
              <span>Review KYC Queue</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Election Lifecycle */}
        <div className="gov-card p-5 space-y-3.5">
          <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2">1. Election Lifecycle Controls</h2>
          <div className="flex space-x-2">
            <input
              type="text"
              placeholder="New Election Title (e.g. Senate Election 2026)"
              value={newElectionName}
              onChange={(e) => setNewElectionName(e.target.value)}
              className="flex-1 gov-input text-xs"
            />
            <button
              type="button"
              onClick={onCreateElection}
              disabled={actionLoading.length > 0}
              className="btn-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
            >
              Create
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={onStartElection}
              disabled={!electionData || electionData.starttime > 0 || electionData.cancelled || electionData.activecandidates === 0 || actionLoading.length > 0}
              className="btn-primary py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start</span>
            </button>
            {!electionData?.paused ? (
              <button
                type="button"
                onClick={onPauseElection}
                disabled={!electionData || electionData.starttime === 0 || electionData.cancelled || isEnded || actionLoading.length > 0}
                className="btn-secondary py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onResumeElection}
                disabled={actionLoading.length > 0}
                className="btn-primary py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Resume</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmCancelOpen(true)}
              disabled={!electionData || electionData.cancelled || electionData.resultdeclared || actionLoading.length > 0}
              className="btn-danger py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={onCalculateWinner}
              disabled={!electionData || !isEnded || electionData.paused || electionData.cancelled || electionData.resultdeclared || actionLoading.length > 0}
              className="btn-navy py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-[#D69E36]" />
              <span>Certify</span>
            </button>
          </div>

          <div className="flex space-x-2 pt-2 border-t border-[#E3E8EF]">
            <input
              type="number"
              min="1"
              max="1440"
              value={extendMinutes}
              onChange={(e) => setExtendMinutes(e.target.value)}
              placeholder="Minutes"
              className="w-24 gov-input text-xs font-mono"
            />
            <button
              type="button"
              onClick={onExtendElection}
              disabled={!electionData || electionData.starttime === 0 || electionData.cancelled || electionData.resultdeclared || actionLoading.length > 0}
              className="flex-1 btn-secondary py-2 rounded-lg text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#17847C]" />
              <span>Extend Duration (Minutes)</span>
            </button>
          </div>
        </div>

        {/* 2. Candidate Management */}
        <div className="gov-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2">2. Candidate Management</h2>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" placeholder="Candidate Full Name" value={newCandidateName} onChange={(e) => setNewCandidateName(e.target.value)} className="gov-input text-xs" />
            <input type="text" placeholder="Party / Affiliation" value={newCandidateParty} onChange={(e) => setNewCandidateParty(e.target.value)} className="gov-input text-xs" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="number" placeholder="Age (≥18)" value={newCandidateAge} onChange={(e) => setNewCandidateAge(e.target.value)} className="gov-input text-xs col-span-1" />
            <input type="text" placeholder="Candidate Wallet (0x...)" value={newCandidateAddress} onChange={(e) => setNewCandidateAddress(e.target.value)} className="gov-input font-mono text-xs col-span-2" />
          </div>
          <button
            type="button"
            onClick={onAddCandidate}
            disabled={electionCount === 0 || (electionData && electionData.starttime > 0) || electionData?.cancelled || actionLoading.length > 0}
            className="w-full btn-primary py-2 rounded-lg text-xs cursor-pointer"
          >
            Register Candidate
          </button>
          <div className="flex space-x-2 pt-2 border-t border-[#E3E8EF]">
            <input type="number" placeholder="Candidate ID" value={withdrawCandidateId} onChange={(e) => setWithdrawCandidateId(e.target.value)} className="flex-1 gov-input text-xs" />
            <button
              type="button"
              onClick={() => onWithdrawCandidate()}
              disabled={electionCount === 0 || (electionData && electionData.starttime > 0) || actionLoading.length > 0}
              className="btn-danger px-4 py-2 rounded-lg text-xs cursor-pointer"
            >
              Withdraw
            </button>
          </div>

          {candidatesList.length > 0 && (
            <div className="pt-2 border-t border-[#E3E8EF] space-y-1.5 max-h-36 overflow-y-auto pr-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#718096]">
                Registered Candidates ({candidatesList.length})
              </div>
              {candidatesList.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
                  <span className="truncate">
                    <span className="font-mono font-bold text-[#17847C]">#{c.id}</span>{' '}
                    <span className="font-semibold text-[#14243A]">{c.name}</span>{' '}
                    <span className="text-[#718096]">({c.party})</span>
                  </span>
                  {c.active ? (
                    electionData && electionData.starttime === 0 && !electionData.cancelled ? (
                      <button
                        type="button"
                        onClick={() => onWithdrawCandidate(c.id)}
                        disabled={actionLoading.length > 0}
                        className="text-[11px] font-semibold text-[#C74646] hover:underline ml-2 flex-shrink-0 cursor-pointer"
                      >
                        Withdraw
                      </button>
                    ) : (
                      <StatusBadge label="Active" tone="success" />
                    )
                  ) : (
                    <StatusBadge label="Withdrawn" tone="error" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Verifier Authorization */}
        <div className="gov-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2">3. Verifier Authorization</h2>
          <div className="flex space-x-2">
            <input type="text" placeholder="Authorize Verifier 0x..." value={newVerifierAddr} onChange={(e) => setNewVerifierAddr(e.target.value)} className="flex-1 gov-input font-mono text-xs" />
            <button type="button" onClick={onAddVerifier} disabled={actionLoading.length > 0} className="btn-primary px-4 py-2 rounded-lg text-xs cursor-pointer">
              Authorize
            </button>
          </div>
          <div className="flex space-x-2">
            <input type="text" placeholder="Revoke Verifier 0x..." value={removeVerifierAddr} onChange={(e) => setRemoveVerifierAddr(e.target.value)} className="flex-1 gov-input font-mono text-xs" />
            <button type="button" onClick={onRemoveVerifier} disabled={actionLoading.length > 0} className="btn-secondary px-4 py-2 rounded-lg text-xs text-[#C74646] cursor-pointer">
              Revoke
            </button>
          </div>
        </div>

        {/* 4. Manual EVT Issuance */}
        <div className="gov-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#14243A] border-b border-[#E3E8EF] pb-2">4. Issue EVT Voting Token</h2>
          <p className="text-xs text-[#718096]">Issue 1 EVT token to a 2-Step Verified voter before voting begins.</p>
          <div className="flex space-x-2">
            <input type="text" placeholder="Verified Voter Address 0x..." value={issueEvtVoterAddr} onChange={(e) => setIssueEvtVoterAddr(e.target.value)} className="flex-1 gov-input font-mono text-xs" />
            <button
              type="button"
              onClick={onIssueEvt}
              disabled={electionCount === 0 || (electionData && electionData.starttime > 0) || actionLoading.length > 0}
              className="btn-navy px-4 py-2 rounded-lg text-xs cursor-pointer"
            >
              Issue 1 EVT
            </button>
          </div>
        </div>
      </div>

      <ConfirmationModal
        open={confirmCancelOpen}
        title="Permanently Cancel Election"
        description={
          electionData
            ? `Are you sure you want to permanently cancel Election #${electionData.id} (${electionData.name})? This on-chain action cannot be undone.`
            : 'Are you sure you want to permanently cancel this election?'
        }
        confirmLabel="Confirm Cancellation"
        confirmVariant="danger"
        loading={actionLoading.includes('Cancel')}
        onConfirm={() => {
          setConfirmCancelOpen(false);
          onCancelElection();
        }}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </div>
  );
}
