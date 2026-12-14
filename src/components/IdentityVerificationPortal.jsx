import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import {
  ShieldCheck,
  Upload,
  FileCheck2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ScanLine,
  Loader2,
  UserCheck,
  Lock,
  FileWarning,
  RefreshCw,
  Check
} from 'lucide-react';
import { verifyIdentityDocument } from '../utils/kycVerifier.js';

const KYC_STATUS_LABELS = ['Unverified', 'Step 1 Submitted (Pending Verifier)', 'Verified (2-Step Complete)', 'Rejected'];

export default function IdentityVerificationPortal({
  account,
  contract,
  readContract,
  isVerifier,
  isRegisteredVoter,
  kycStatus,
  kycRecord,
  actionLoading,
  handleTx,
  showNotification
}) {
  // Step 1: Citizen Document Upload & OCR State
  const [docType, setDocType] = useState('CNIC');
  const [fullName, setFullName] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [scanProgress, setScanProgress] = useState({ active: false, stage: '', percent: 0 });
  const [auditResult, setAuditResult] = useState(null);

  // Step 2: Verifier Pending Queue State
  const [pendingList, setPendingList] = useState([]);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [verifierAttested, setVerifierAttested] = useState({});
  const [rejectReason, setRejectReason] = useState('Document authenticity or identity mismatch');
  const [manualLookupAddr, setManualLookupAddr] = useState('');

  const activeContract = contract || readContract;

  const fetchPendingQueue = useCallback(async () => {
    if (!activeContract) return;
    try {
      setLoadingQueue(true);
      const count = Number(await activeContract.getPendingKycCount());
      if (count === 0) {
        setPendingList([]);
        return;
      }
      const walletAddrs = await Promise.all(
        Array.from({ length: count }, (_, i) => activeContract.pendingKycWallets(i))
      );
      const records = await Promise.all(
        walletAddrs.map((walletAddr) => activeContract.kycRecords(walletAddr))
      );
      const items = walletAddrs.map((walletAddr, idx) => {
        const rec = records[idx];
        return {
          wallet: walletAddr,
          identityHash: rec.identityHash,
          documentHash: rec.documentHash,
          docType: rec.docType,
          authenticityScore: Number(rec.authenticityScore),
          submittedAt: Number(rec.submittedAt),
          verifiedAt: Number(rec.verifiedAt),
          verifiedBy: rec.verifiedBy,
          status: Number(rec.status),
          rejectionReason: rec.rejectionReason
        };
      });
      setPendingList(items.reverse());
    } catch (err) {
      console.warn('Could not load pending KYC queue:', err);
    } finally {
      setLoadingQueue(false);
    }
  }, [activeContract]);

  useEffect(() => {
    fetchPendingQueue();
  }, [fetchPendingQueue]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setAuditResult(null);
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl('');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRunAuthenticityScan = async () => {
    try {
      setAuditResult(null);
      setScanProgress({ active: true, stage: 'Initializing document scanner...', percent: 5 });
      const result = await verifyIdentityDocument({
        file: selectedFile,
        docType,
        fullName,
        docNumber,
        onProgress: ({ stage, percent }) => {
          setScanProgress({ active: true, stage, percent });
        }
      });
      setAuditResult(result);
      if (result.isGenuine) {
        showNotification('success', `Document passed Authenticity Verification (${result.score}/100). You can now submit Step 1 on-chain.`);
      } else {
        showNotification('error', `Document flagged as SUSPICIOUS/FAKE (${result.score}/100). Submission blocked.`);
      }
    } catch (err) {
      showNotification('error', err.message || 'Document scan failed.');
    } finally {
      setScanProgress((prev) => ({ ...prev, active: false }));
    }
  };

  const handleSubmitStep1OnChain = async () => {
    if (!account || !contract) {
      return showNotification('error', 'Please connect your MetaMask wallet first.');
    }
    if (!auditResult || !auditResult.isGenuine) {
      return showNotification('error', 'Document must pass OCR & Authenticity Verification before Step 1 submission.');
    }

    await handleTx(
      'Submit Step 1 Identity & Document Verification',
      contract.submitKYC(
        auditResult.identityHash,
        auditResult.documentHash,
        auditResult.docType,
        auditResult.score
      ),
      () => {
        setAuditResult(null);
        setSelectedFile(null);
        setPreviewUrl('');
        setFullName('');
        setDocNumber('');
        fetchPendingQueue();
      }
    );
  };

  const handleApproveStep2 = async (voterAddr) => {
    if (!isVerifier) {
      return showNotification('error', 'Only an Authorized Verifier can execute Step 2 approval.');
    }
    if (!verifierAttested[voterAddr]) {
      return showNotification('warning', 'Please check the Step 2 Verifier Attestation box before approving.');
    }
    await handleTx('Approve Step 2 KYC & Register Voter', contract.approveKYC(voterAddr), () => {
      fetchPendingQueue();
    });
  };

  const handleRejectStep2 = async (voterAddr) => {
    if (!isVerifier) {
      return showNotification('error', 'Only an Authorized Verifier can reject KYC requests.');
    }
    const reason = rejectReason.trim() || 'Document authenticity check failed';
    await handleTx('Reject KYC Submission', contract.rejectKYC(voterAddr, reason), () => {
      fetchPendingQueue();
    });
  };

  const handleManualLookup = async () => {
    if (!ethers.isAddress(manualLookupAddr)) {
      return showNotification('error', 'Enter a valid Ethereum wallet address to inspect.');
    }
    try {
      const rec = await activeContract.kycRecords(manualLookupAddr);
      const statusNum = Number(rec.status);
      if (statusNum === 0) {
        return showNotification('info', 'This wallet has not submitted Step 1 KYC yet.');
      }
      setPendingList((prev) => {
        const filtered = prev.filter((item) => item.wallet.toLowerCase() !== manualLookupAddr.toLowerCase());
        return [
          {
            wallet: manualLookupAddr,
            identityHash: rec.identityHash,
            documentHash: rec.documentHash,
            docType: rec.docType,
            authenticityScore: Number(rec.authenticityScore),
            submittedAt: Number(rec.submittedAt),
            verifiedAt: Number(rec.verifiedAt),
            verifiedBy: rec.verifiedBy,
            status: statusNum,
            rejectionReason: rec.rejectionReason
          },
          ...filtered
        ];
      });
    } catch (err) {
      showNotification('error', 'Could not inspect wallet KYC record.');
    }
  };

  const pendingOnly = pendingList.filter((item) => item.status === 1);
  const historyList = pendingList.filter((item) => item.status === 2 || item.status === 3);

  return (
    <div className="space-y-6">
      {/* 2-STEP VERIFICATION STEPPER BANNER */}
      <div className="gov-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E3E8EF] pb-4 mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-[#14243A] text-[#D5B875] flex items-center justify-center border border-[#D5B875]/40">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#14243A]">Two-Step Identity &amp; Document Verification (KYC)</h3>
              <p className="text-xs text-[#718096]">
                Mandatory Gate: Upload ID (CNIC, Passport or Driving License) &rarr; OCR &amp; Authenticity Scan &rarr; Verifier Step 2 Approval.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                kycStatus === 2
                  ? 'bg-emerald-50 text-[#198754] border-emerald-300'
                  : kycStatus === 1
                  ? 'bg-amber-50 text-[#D69E36] border-amber-300'
                  : kycStatus === 3
                  ? 'bg-rose-50 text-[#C74646] border-rose-300'
                  : 'bg-[#F5F6F8] text-[#182638] border-[#E3E8EF]'
              }`}
            >
              Your KYC Status: {KYC_STATUS_LABELS[kycStatus] || 'Unverified'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className={`p-3.5 rounded-xl border ${kycStatus >= 1 && kycStatus !== 3 ? 'bg-[#17847C]/10 border-[#17847C]/35' : 'bg-[#F5F6F8] border-[#E3E8EF]'}`}>
            <div className="font-bold text-[#14243A] flex items-center space-x-1.5">
              <span className="w-5 h-5 rounded-full bg-[#14243A] text-white text-[11px] flex items-center justify-center">1</span>
              <span>Step 1: Document Upload &amp; OCR</span>
            </div>
            <p className="text-[#718096] mt-1">Upload CNIC, Passport or Driving License. System scans text &amp; verifies authenticity.</p>
          </div>
          <div className={`p-3.5 rounded-xl border ${kycStatus === 2 ? 'bg-[#17847C]/10 border-[#17847C]/35' : kycStatus === 1 ? 'bg-amber-50 border-amber-200' : 'bg-[#F5F6F8] border-[#E3E8EF]'}`}>
            <div className="font-bold text-[#14243A] flex items-center space-x-1.5">
              <span className="w-5 h-5 rounded-full bg-[#14243A] text-white text-[11px] flex items-center justify-center">2</span>
              <span>Step 2: Verifier Double Check</span>
            </div>
            <p className="text-[#718096] mt-1">Authorized Verifier audits your Step 1 hashes &amp; score and approves registration on-chain.</p>
          </div>
          <div className={`p-3.5 rounded-xl border ${isRegisteredVoter ? 'bg-[#17847C]/10 border-[#17847C]/35' : 'bg-[#F5F6F8] border-[#E3E8EF]'}`}>
            <div className="font-bold text-[#14243A] flex items-center space-x-1.5">
              <span className="w-5 h-5 rounded-full bg-[#14243A] text-white text-[11px] flex items-center justify-center">3</span>
              <span>Voting Eligibility Unlocked</span>
            </div>
            <p className="text-[#718096] mt-1">Unverified or Step-1-only users are strictly blocked from claiming EVT or voting.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: STEP 1 — CITIZEN DOCUMENT UPLOAD & AUTHENTICITY SCAN */}
        <div className="gov-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-3">
            <div>
              <h4 className="font-bold text-base text-[#14243A]">Step 1: Citizen Identity &amp; Document Scan</h4>
              <p className="text-xs text-[#718096]">Submit your own wallet for KYC verification</p>
            </div>
            {kycStatus === 2 && (
              <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-50 text-[#198754] border border-emerald-200 flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified</span>
              </span>
            )}
          </div>

          {kycStatus === 2 ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2">
              <div className="font-bold flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#198754]" />
                <span>Your Two-Step Identity Verification is Complete!</span>
              </div>
              <p>Document Type: <strong>{kycRecord?.docType || 'Verified ID'}</strong> | Authenticity Score: <strong>{kycRecord?.authenticityScore || 100}/100</strong></p>
              <p className="font-mono text-[11px] break-all text-[#198754]">Identity Hash: {kycRecord?.identityHash}</p>
            </div>
          ) : kycStatus === 1 ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
              <div className="font-bold flex items-center space-x-1.5">
                <Loader2 className="w-4 h-4 animate-spin text-[#D69E36]" />
                <span>Step 1 Submitted — Waiting for Step 2 Verifier Approval</span>
              </div>
              <p>Your document passed OCR &amp; authenticity checks (Score: <strong>{kycRecord?.authenticityScore}/100</strong>). An Authorized Verifier must now approve Step 2 before you can claim EVT or vote.</p>
              <p className="font-mono text-[11px] break-all">Document Hash: {kycRecord?.documentHash}</p>
            </div>
          ) : (
            <>
              {kycStatus === 3 && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[#C74646] text-xs flex items-start space-x-2">
                  <XCircle className="w-4 h-4 text-[#C74646] flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Previous KYC Rejected:</strong> {kycRecord?.rejectionReason || 'Document check failed'}. Please upload a genuine document below.
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#182638] uppercase tracking-wider mb-1.5">
                  1. Select Identity Document Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['CNIC', 'Passport', 'Driving License'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => { setDocType(type); setAuditResult(null); }}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        docType === type
                          ? 'bg-[#14243A] text-white border-[#14243A] shadow-sm'
                          : 'btn-secondary'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#182638] uppercase tracking-wider mb-1">
                    2. Full Legal Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Shahzaib Sarwar"
                    value={fullName}
                    onChange={(e) => { setFullName(e.target.value); setAuditResult(null); }}
                    className="w-full gov-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#182638] uppercase tracking-wider mb-1">
                    3. {docType} Number
                  </label>
                  <input
                    type="text"
                    placeholder={docType === 'CNIC' ? '35201-1234567-8' : docType === 'Passport' ? 'AB1234567' : 'DL-35201-99881'}
                    value={docNumber}
                    onChange={(e) => { setDocNumber(e.target.value); setAuditResult(null); }}
                    className="w-full gov-input font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#182638] uppercase tracking-wider mb-1">
                    4. Date of Birth
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full gov-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#182638] uppercase tracking-wider mb-1.5">
                  5. Upload {docType} Image (PNG / JPG / WEBP)
                </label>
                <label className="flex flex-col items-center justify-center w-full p-4 border-2 border-dashed border-[#E3E8EF] rounded-xl bg-[#F5F6F8] hover:bg-[#17847C]/5 hover:border-[#17847C] transition cursor-pointer">
                  <Upload className="w-6 h-6 text-[#17847C] mb-1.5" />
                  <span className="text-xs font-semibold text-[#182638]">
                    {selectedFile ? selectedFile.name : `Click to upload ${docType} front image`}
                  </span>
                  <span className="text-[11px] text-[#718096] mt-0.5">
                    Real browser OCR &amp; forgery forensics will scan this image
                  </span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileChange} className="hidden" />
                </label>

                {previewUrl && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-[#E3E8EF] bg-[#F5F6F8] max-h-44 flex items-center justify-center">
                    <img src={previewUrl} alt="Uploaded ID Preview" className="max-h-44 object-contain" />
                  </div>
                )}
              </div>

              {scanProgress.active && (
                <div className="p-3 rounded-xl bg-[#F5F6F8] border border-[#E3E8EF] space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#182638]">
                    <span className="flex items-center space-x-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#17847C]" />
                      <span>{scanProgress.stage}</span>
                    </span>
                    <span>{scanProgress.percent}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#E3E8EF] rounded-full overflow-hidden">
                    <div className="h-full bg-[#17847C] transition-all duration-300" style={{ width: `${scanProgress.percent}%` }} />
                  </div>
                </div>
              )}

              {auditResult && (
                <div className={`p-4 rounded-xl border text-xs space-y-2.5 ${
                  auditResult.isGenuine ? 'bg-emerald-50/80 border-emerald-300' : 'bg-rose-50 border-rose-300'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-bold flex items-center space-x-1.5 ${auditResult.isGenuine ? 'text-emerald-900' : 'text-rose-900'}`}>
                      {auditResult.isGenuine ? <FileCheck2 className="w-4 h-4 text-[#198754]" /> : <FileWarning className="w-4 h-4 text-[#C74646]" />}
                      <span>{auditResult.isGenuine ? 'AUTHENTIC DOCUMENT VERIFIED' : 'FAKE / SUSPICIOUS DOCUMENT REJECTED'}</span>
                    </span>
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-white border border-[#E3E8EF] text-[#14243A]">
                      Score: {auditResult.score}/100
                    </span>
                  </div>

                  <div className="space-y-1">
                    {auditResult.checks.map((chk, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-2 text-[11px]">
                        <span className="flex items-center space-x-1 font-medium text-[#182638]">
                          {chk.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-[#198754] flex-shrink-0" /> : <XCircle className="w-3.5 h-3.5 text-[#C74646] flex-shrink-0" />}
                          <span>{chk.label}</span>
                        </span>
                        <span className="text-[#718096] text-right">{chk.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleRunAuthenticityScan}
                  disabled={scanProgress.active || !selectedFile}
                  className="py-2.5 px-3 btn-secondary rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <ScanLine className="w-4 h-4 text-[#17847C]" />
                  <span>Scan &amp; Verify Authenticity</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmitStep1OnChain}
                  disabled={!account || !auditResult?.isGenuine || actionLoading.length > 0}
                  className="py-2.5 px-3 btn-primary rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  {actionLoading.includes('Step 1') ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  <span>Submit Step 1 On-Chain</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: STEP 2 — AUTHORIZED VERIFIER REVIEW & APPROVAL */}
        <div className="gov-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-3">
            <div>
              <h4 className="font-bold text-base text-[#14243A]">Step 2: Authorized Verifier Attestation</h4>
              <p className="text-xs text-[#718096]">Only Authorized Verifiers can finalize Step 2 registration</p>
            </div>
            <button
              type="button"
              onClick={fetchPendingQueue}
              disabled={loadingQueue}
              className="p-2 rounded-lg border border-[#E3E8EF] hover:bg-[#F5F6F8] text-[#718096] cursor-pointer"
              title="Refresh Pending KYC Queue"
            >
              <RefreshCw className={`w-4 h-4 ${loadingQueue ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className={`p-3.5 rounded-xl border text-xs flex items-center space-x-2 ${
            isVerifier ? 'bg-[#17847C]/10 border-[#17847C]/30 text-[#14243A]' : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            {isVerifier ? (
              <>
                <UserCheck className="w-4 h-4 text-[#17847C] flex-shrink-0" />
                <span><strong>Authorized Verifier Active:</strong> You can approve or reject Step 1 KYC submissions below.</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-[#D69E36] flex-shrink-0" />
                <span><strong>Verifier Access Required:</strong> Connect an Authorized Verifier wallet (or ask Admin to authorize your address) to perform Step 2 approvals.</span>
              </>
            )}
          </div>

          {/* Lookup Specific Wallet */}
          <div className="flex space-x-2">
            <input
              type="text"
              placeholder="Inspect voter wallet 0x..."
              value={manualLookupAddr}
              onChange={(e) => setManualLookupAddr(e.target.value)}
              className="flex-1 gov-input font-mono text-xs"
            />
            <button
              type="button"
              onClick={handleManualLookup}
              className="px-3.5 py-2 btn-secondary text-xs rounded-xl font-bold cursor-pointer"
            >
              Lookup
            </button>
          </div>

          {isVerifier && (
            <div>
              <label className="block text-[11px] font-bold text-[#718096] uppercase tracking-wider mb-1">
                Default Rejection Reason (if rejecting)
              </label>
              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full gov-input text-xs"
              />
            </div>
          )}

          {/* Pending Step 1 Queue */}
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {pendingOnly.length === 0 ? (
              <div className="text-center py-8 bg-[#F5F6F8] rounded-xl border border-dashed border-[#E3E8EF] text-xs text-[#718096]">
                No pending Step 1 KYC submissions awaiting Step 2 review.
              </div>
            ) : (
              pendingOnly.map((item) => (
                <div key={item.wallet} className="p-4 rounded-xl bg-[#F5F6F8] border border-[#E3E8EF] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#14243A]">{item.wallet.slice(0, 8)}...{item.wallet.slice(-6)}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#198754] border border-emerald-200 font-bold text-[11px]">
                      {item.docType} • Score {item.authenticityScore}/100
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#718096] break-all">
                    <div>ID Hash: {item.identityHash.slice(0, 26)}...</div>
                    <div>Doc Hash: {item.documentHash.slice(0, 26)}...</div>
                  </div>

                  {isVerifier && (
                    <>
                      <label className="flex items-center space-x-2 text-[11px] text-[#182638] cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={Boolean(verifierAttested[item.wallet])}
                          onChange={(e) => setVerifierAttested((prev) => ({ ...prev, [item.wallet]: e.target.checked }))}
                          className="rounded border-[#E3E8EF] text-[#17847C] focus:ring-[#17847C]"
                        />
                        <span>Step 2 Attestation: I confirm document authenticity &amp; voter identity match.</span>
                      </label>

                      <div className="flex space-x-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApproveStep2(item.wallet)}
                          disabled={actionLoading.length > 0}
                          className="flex-1 py-2 btn-primary rounded-xl text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve Step 2</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectStep2(item.wallet)}
                          disabled={actionLoading.length > 0}
                          className="px-3.5 py-2 btn-danger rounded-xl text-xs font-bold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Verification History */}
          {historyList.length > 0 && (
            <div className="pt-4 border-t border-[#E3E8EF] space-y-2">
              <h5 className="text-xs font-bold text-[#14243A] uppercase tracking-wider">Verification History</h5>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {historyList.map((item) => (
                  <div key={item.wallet} className="p-3 rounded-xl bg-white border border-[#E3E8EF] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-semibold text-[#182638]">{item.wallet.slice(0, 8)}...{item.wallet.slice(-6)}</span>
                      <span className="text-[11px] text-[#718096] ml-2">({item.docType} • {item.authenticityScore}/100)</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      item.status === 2
                        ? 'bg-emerald-50 text-[#198754] border border-emerald-200'
                        : 'bg-rose-50 text-[#C74646] border border-rose-200'
                    }`}>
                      {item.status === 2 ? 'Verified' : 'Rejected'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
