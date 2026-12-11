import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI, SEPOLIA_CHAIN_ID, SEPOLIA_RPC_URL } from './contracts/contractConfig.js';
import IdentityVerificationPortal from './components/IdentityVerificationPortal.jsx';
import {
  LayoutDashboard,
  Vote,
  Users,
  UserCheck,
  ShieldCheck,
  BarChart3,
  History,
  Settings,
  Menu,
  X,
  Globe,
  Award,
  Play,
  Pause,
  RotateCcw,
  Ban,
  UserPlus,
  KeyRound,
  Coins,
  Clock,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  LogOut,
  Check,
  Radio,
  UserX,
  Plus,
  ArrowRight,
  Loader2,
  Lock,
  HandCoins,
  ChevronRight,
  FileCheck2,
  Sun,
  Moon,
  Home,
  Shield,
  Eye,
  FileText,
  Layers
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'elections', label: 'Elections', icon: Vote },
  { id: 'candidates', label: 'Candidates & Voting', icon: Users },
  { id: 'kyc', label: 'Voter Registration', icon: UserCheck },
  { id: 'results', label: 'Election Results', icon: BarChart3 },
  { id: 'audit', label: 'Audit History', icon: History },
  { id: 'admin', label: 'Admin Console', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: Settings }
];

function getElectionStatusInfo(e, nowTs) {
  if (!e) return { label: 'Not Selected', tone: 'slate' };
  if (e.cancelled) return { label: 'Cancelled', tone: 'error' };
  if (e.resultdeclared) return { label: 'Certified', tone: 'navy' };
  if (e.paused) return { label: 'Paused', tone: 'gold' };
  if (e.starttime === 0) return { label: 'Upcoming', tone: 'slate' };
  if (e.endtime > 0 && nowTs >= e.endtime) return { label: 'Ended', tone: 'gold' };
  return { label: 'Active', tone: 'success' };
}

function StatusBadge({ label, tone }) {
  const styles = {
    success: 'badge-success bg-green-50 text-[#16A34A] border-green-200',
    error: 'badge-error bg-red-50 text-[#DC2626] border-red-200',
    gold: 'badge-gold bg-amber-50 text-[#D97706] border-amber-200',
    navy: 'badge-navy bg-[#10213A]/10 text-[#10213A] border-[#10213A]/20',
    slate: 'badge-slate bg-slate-100 text-[#667085] border-[#E2E8F0]'
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${styles[tone] || styles.slate}`}>
      {label}
    </span>
  );
}

function getInitials(name) {
  return (name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function App() {
  // Web3 State
  const [account, setAccount] = useState('');
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);
  const [readContract, setReadContract] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState('0.0');

  // Roles & Identity State
  const [adminAddress, setAdminAddress] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isVerifier, setIsVerifier] = useState(false);
  const [isRegisteredVoter, setIsRegisteredVoter] = useState(false);
  const [kycStatus, setKycStatus] = useState(0);
  const [kycRecord, setKycRecord] = useState(null);

  // Elections & Candidate Data
  const [electionCount, setElectionCount] = useState(0);
  const [allElections, setAllElections] = useState([]);
  const [selectedElectionId, setSelectedElectionId] = useState(0);
  const [electionData, setElectionData] = useState(null);
  const [candidatesList, setCandidatesList] = useState([]);
  const [winnersList, setWinnersList] = useState([]);
  const [voterEvtBalance, setVoterEvtBalance] = useState(0);
  const [userHasVoted, setUserHasVoted] = useState(false);
  const [verifiedVoterCount, setVerifiedVoterCount] = useState(0);

  // Live Contract Event Logs
  const [eventLogs, setEventLogs] = useState([]);

  // Navigation & UI State
  const [activePage, setActivePage] = useState('home');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [nowTimestamp, setNowTimestamp] = useState(Math.floor(Date.now() / 1000));

  // Voting Flow State (Selection -> Review Modal -> Official Receipt)
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [reviewVoteOpen, setReviewVoteOpen] = useState(false);
  const [voteReceipt, setVoteReceipt] = useState(null);

  // Admin Forms
  const [newElectionName, setNewElectionName] = useState('');
  const [newCandidateName, setNewCandidateName] = useState('');
  const [newCandidateParty, setNewCandidateParty] = useState('');
  const [newCandidateAge, setNewCandidateAge] = useState('');
  const [newCandidateAddress, setNewCandidateAddress] = useState('');
  const [withdrawCandidateId, setWithdrawCandidateId] = useState('');
  const [newVerifierAddr, setNewVerifierAddr] = useState('');
  const [removeVerifierAddr, setRemoveVerifierAddr] = useState('');
  const [issueEvtVoterAddr, setIssueEvtVoterAddr] = useState('');
  const [extendMinutes, setExtendMinutes] = useState('5');

  // Live Countdown Tick
  useEffect(() => {
    const interval = setInterval(() => {
      setNowTimestamp(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const showNotification = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => {
      setStatusMsg({ type: '', text: '' });
    }, 9000);
  };

  // Setup Public Fallback Provider (with JSON-RPC batching for fast sync)
  useEffect(() => {
    try {
      const publicRpc = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL, SEPOLIA_CHAIN_ID, {
        staticNetwork: true,
        batchMaxCount: 15
      });
      const readOnly = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, publicRpc);
      setReadContract(readOnly);
    } catch (e) {
      console.warn('Public RPC fallback error:', e);
    }
  }, []);

  // Switch to Sepolia
  const switchToSepolia = async () => {
    if (!window.ethereum) return false;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }]
      });
      return true;
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: '0xaa36a7',
              chainName: 'Sepolia Testnet',
              nativeCurrency: { name: 'SepoliaETH', symbol: 'ETH', decimals: 18 },
              rpcUrls: [SEPOLIA_RPC_URL],
              blockExplorerUrls: ['https://sepolia.etherscan.io']
            }]
          });
          return true;
        } catch (addErr) {
          console.warn('Add Sepolia network declined:', addErr);
          return false;
        }
      }
      console.warn('Switch to Sepolia declined:', switchError);
      return false;
    }
  };

  // Connect MetaMask
  const connectWallet = async () => {
    if (!window.ethereum) {
      showNotification('error', 'MetaMask is not detected. Please install MetaMask to interact with this DApp.');
      return;
    }
    try {
      setLoading(true);
      let web3Provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await web3Provider.send('eth_requestAccounts', []);
      let network = await web3Provider.getNetwork();

      // Auto-prompt switching to Sepolia if MetaMask is on another network (prevents BAD_DATA 0x errors)
      if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
        const switched = await switchToSepolia();
        if (switched) {
          web3Provider = new ethers.BrowserProvider(window.ethereum);
          network = await web3Provider.getNetwork();
        }
      }

      const currentAcc = accounts[0];
      const connectedChainId = Number(network.chainId);
      const isSepolia = connectedChainId === SEPOLIA_CHAIN_ID;
      const bal = await web3Provider.getBalance(currentAcc);

      setProvider(web3Provider);
      setAccount(currentAcc);
      setChainId(connectedChainId);
      setBalance(Number(ethers.formatEther(bal)).toFixed(4));

      const signer = await web3Provider.getSigner();
      const currentContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      setContract(isSepolia ? currentContract : null);

      // Always read contract state via Sepolia-bound contract (falls back to readContract if user declined network switch)
      const queryContract = isSepolia
        ? currentContract
        : (readContract || new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, new ethers.JsonRpcProvider(SEPOLIA_RPC_URL)));

      try {
        const [adminAddr, isVer, isReg] = await Promise.all([
          queryContract.admin(),
          queryContract.verifiers(currentAcc),
          queryContract.registeredvoters(currentAcc)
        ]);
        setAdminAddress(adminAddr);
        setIsAdmin(adminAddr.toLowerCase() === currentAcc.toLowerCase());
        setIsVerifier(Boolean(isVer));
        setIsRegisteredVoter(Boolean(isReg));

        const rec = await queryContract.kycRecords(currentAcc);
        setKycStatus(Number(rec.status));
        setKycRecord({
          identityHash: rec.identityHash,
          documentHash: rec.documentHash,
          docType: rec.docType,
          authenticityScore: Number(rec.authenticityScore),
          rejectionReason: rec.rejectionReason
        });
      } catch (readErr) {
        console.warn('Contract state check warning:', readErr);
      }

      if (!isSepolia) {
        showNotification('warning', 'Wallet connected on another network. Click "Switch to Sepolia" to submit transactions.');
      } else {
        showNotification('success', `Wallet connected: ${currentAcc.slice(0, 6)}...${currentAcc.slice(-4)}`);
      }
    } catch (err) {
      console.error(err);
      showNotification('error', err.message || 'Failed to connect MetaMask.');
    } finally {
      setLoading(false);
    }
  };

  // Switch Wallet Account (MetaMask)
  const handleSwitchWallet = async () => {
    if (!window.ethereum) return;
    setWalletMenuOpen(false);
    try {
      await window.ethereum.request({
        method: 'wallet_requestPermissions',
        params: [{ eth_accounts: {} }]
      });
      await connectWallet();
    } catch (err) {
      if (err.code !== 4001) {
        showNotification('error', err.message || 'Could not switch MetaMask account.');
      }
    }
  };

  // Sign Out / Disconnect Wallet
  const handleDisconnectWallet = async () => {
    setWalletMenuOpen(false);
    try {
      if (window.ethereum?.request) {
        await window.ethereum.request({
          method: 'wallet_revokePermissions',
          params: [{ eth_accounts: {} }]
        }).catch(() => {});
      }
    } finally {
      setAccount('');
      setProvider(null);
      setContract(null);
      setChainId(null);
      setBalance('0.0');
      setIsAdmin(false);
      setIsVerifier(false);
      setIsRegisteredVoter(false);
      setKycStatus(0);
      setKycRecord(null);
      setVoterEvtBalance(0);
      setUserHasVoted(false);
      showNotification('info', 'Signed out successfully.');
    }
  };

  // Refresh Blockchain State (parallelized + batched RPC)
  const handleRefreshAll = async () => {
    if (isRefreshing) return;
    try {
      setIsRefreshing(true);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Sync timed out')), 12000)
      );
      await Promise.race([
        Promise.all([
          fetchGlobalData(),
          selectedElectionId > 0 ? fetchElectionDetails(selectedElectionId) : Promise.resolve()
        ]),
        timeoutPromise
      ]);
      showNotification('success', 'Blockchain state synchronized with Sepolia.');
    } catch (err) {
      showNotification('error', err.message === 'Sync timed out' ? 'Sepolia RPC is slow right now. Please try again.' : 'Failed to refresh blockchain state.');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Wallet Event Listeners
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          setAccount('');
          setContract(null);
          setIsAdmin(false);
          setIsVerifier(false);
          setIsRegisteredVoter(false);
          setKycStatus(0);
          setKycRecord(null);
        } else {
          connectWallet();
        }
      };
      const handleChainChanged = () => window.location.reload();

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, []);

  // Fetch Global Contract State & All Elections Summary
  const fetchGlobalData = useCallback(async () => {
    const activeContract = (contract && chainId === SEPOLIA_CHAIN_ID) ? contract : readContract;
    if (!activeContract) return;

    try {
      const [count, adminAddr] = await Promise.all([
        activeContract.electioncount(),
        activeContract.admin()
      ]);
      const countNum = Number(count);
      setElectionCount(countNum);
      setAdminAddress(adminAddr);

      const electionsPromise = countNum > 0
        ? Promise.all(Array.from({ length: countNum }, (_, idx) => activeContract.election(idx + 1)))
        : Promise.resolve([]);

      const kycCountPromise = activeContract.getPendingKycCount().catch(() => 0n);

      const accountChecksPromise = account
        ? Promise.all([
            activeContract.verifiers(account),
            activeContract.registeredvoters(account),
            activeContract.kycRecords(account).catch(() => null)
          ])
        : Promise.resolve(null);

      const [rawElections, rawKycCount, accountChecks] = await Promise.all([
        electionsPromise,
        kycCountPromise,
        accountChecksPromise
      ]);

      const electionsArr = rawElections.map((e, idx) => ({
        id: idx + 1,
        name: e.name || `Election #${idx + 1}`,
        totalcandidates: Number(e.totalcandidates),
        activecandidates: Number(e.activecandidates),
        starttime: Number(e.starttime),
        endtime: Number(e.endtime),
        totalwinners: Number(e.totalwinners),
        winningvotes: Number(e.winningvotes),
        resultdeclared: Boolean(e.resultdeclared),
        paused: Boolean(e.paused),
        cancelled: Boolean(e.cancelled)
      }));
      setAllElections(electionsArr.reverse());

      if (countNum > 0 && selectedElectionId === 0) {
        setSelectedElectionId(countNum);
      }

      // Count verified KYC voters in parallel
      const kycCount = Number(rawKycCount || 0);
      if (kycCount > 0) {
        try {
          const wallets = await Promise.all(
            Array.from({ length: kycCount }, (_, i) => activeContract.pendingKycWallets(i))
          );
          const recs = await Promise.all(wallets.map((w) => activeContract.kycRecords(w)));
          const verified = recs.filter((rec) => Number(rec.status) === 2).length;
          setVerifiedVoterCount(verified);
        } catch (e) {
          console.warn('KYC count fetch warning:', e);
        }
      } else {
        setVerifiedVoterCount(0);
      }

      if (account && accountChecks) {
        const [isVer, isReg, rec] = accountChecks;
        setIsAdmin(adminAddr.toLowerCase() === account.toLowerCase());
        setIsVerifier(Boolean(isVer));
        setIsRegisteredVoter(Boolean(isReg));
        if (rec) {
          setKycStatus(Number(rec.status));
          setKycRecord({
            identityHash: rec.identityHash,
            documentHash: rec.documentHash,
            docType: rec.docType,
            authenticityScore: Number(rec.authenticityScore),
            rejectionReason: rec.rejectionReason
          });
        }
      }
    } catch (err) {
      console.error('Global data fetch error:', err);
    } finally {
      setInitialLoading(false);
    }
  }, [contract, readContract, account, chainId, selectedElectionId]);

  // Fetch Selected Election Details
  const fetchElectionDetails = useCallback(async (idToFetch) => {
    const activeContract = (contract && chainId === SEPOLIA_CHAIN_ID) ? contract : readContract;
    if (!activeContract || !idToFetch || idToFetch <= 0) {
      setElectionData(null);
      setCandidatesList([]);
      setWinnersList([]);
      return;
    }

    try {
      const e = await activeContract.election(idToFetch);
      const totalCandidates = Number(e.totalcandidates);
      const resultDeclared = Boolean(e.resultdeclared);
      const totalWinners = Number(e.totalwinners);
      const winningVotes = Number(e.winningvotes);

      setElectionData({
        id: idToFetch,
        name: e.name || `Election #${idToFetch}`,
        totalcandidates: totalCandidates,
        activecandidates: Number(e.activecandidates),
        starttime: Number(e.starttime),
        endtime: Number(e.endtime),
        totalwinners: totalWinners,
        winningvotes: winningVotes,
        resultdeclared: resultDeclared,
        paused: Boolean(e.paused),
        cancelled: Boolean(e.cancelled)
      });

      const [rawCandidates, rawWinnerIds, accountElectionState] = await Promise.all([
        totalCandidates > 0
          ? Promise.all(Array.from({ length: totalCandidates }, (_, i) => activeContract.candidates(idToFetch, i + 1)))
          : Promise.resolve([]),
        resultDeclared && totalWinners > 0
          ? Promise.all(Array.from({ length: totalWinners }, (_, i) => activeContract.winners(idToFetch, i + 1)))
          : Promise.resolve([]),
        account
          ? Promise.all([activeContract.evtbalance(idToFetch, account), activeContract.hasvoted(idToFetch, account)])
          : Promise.resolve(null)
      ]);

      const candArr = rawCandidates.map((c, idx) => ({
        id: idx + 1,
        name: c.name,
        party: c.party || 'Independent',
        age: Number(c.age || 0),
        candidateAddress: c.candidateAddress || '',
        votes: Number(c.votes),
        active: Boolean(c.active)
      }));
      setCandidatesList(candArr);

      if (resultDeclared && totalWinners > 0) {
        const winArr = rawWinnerIds.map((candId) => {
          const candDetails = candArr.find((c) => c.id === Number(candId));
          return {
            candidateId: Number(candId),
            name: candDetails ? candDetails.name : `Candidate #${candId}`,
            party: candDetails ? candDetails.party : '',
            votes: candDetails ? candDetails.votes : winningVotes
          };
        });
        setWinnersList(winArr);
      } else {
        setWinnersList([]);
      }

      if (account && accountElectionState) {
        setVoterEvtBalance(Number(accountElectionState[0]));
        setUserHasVoted(Boolean(accountElectionState[1]));
      }
    } catch (err) {
      console.error('Election details fetch error:', err);
    }
  }, [contract, readContract, account, chainId]);

  // Listen to On-Chain Events with Deduplication
  useEffect(() => {
    const activeContract = (contract && chainId === SEPOLIA_CHAIN_ID) ? contract : readContract;
    if (!activeContract) return;

    const seenTxHashes = new Set();

    const addEventLog = (name, data, eventPayload) => {
      const txHash = eventPayload?.log?.transactionHash || eventPayload?.transactionHash;
      const logIdx = eventPayload?.log?.index ?? eventPayload?.index ?? '';
      const uniqueKey = txHash ? `${txHash}-${logIdx}` : `${name}-${data}-${Math.floor(Date.now() / 3000)}`;

      if (seenTxHashes.has(uniqueKey)) return;
      seenTxHashes.add(uniqueKey);

      setEventLogs((prev) => {
        if (prev.length > 0 && prev[0].name === name && prev[0].data === data) return prev;
        return [
          {
            id: uniqueKey,
            txHash: txHash || '',
            name,
            data,
            time: new Date().toLocaleTimeString()
          },
          ...prev.slice(0, 29)
        ];
      });
    };

    try {
      activeContract.on('electioncreated', (electionid, name, event) => {
        addEventLog('electioncreated', `Election #${electionid} ("${name}") created on Sepolia`, event);
        fetchGlobalData();
      });
      activeContract.on('electionstart', (electionid, endtime, event) => {
        addEventLog('electionstart', `Election #${electionid} voting opened until ${new Date(Number(endtime) * 1000).toLocaleTimeString()}`, event);
        fetchElectionDetails(Number(electionid));
        fetchGlobalData();
      });
      activeContract.on('electionpaused', (electionid, event) => {
        addEventLog('electionpaused', `Election #${electionid} paused by Administrator`, event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('electionresumed', (electionid, newEndtime, event) => {
        addEventLog('electionresumed', `Election #${electionid} resumed; closes at ${new Date(Number(newEndtime) * 1000).toLocaleTimeString()}`, event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('electioncancelled', (electionid, event) => {
        addEventLog('electioncancelled', `Election #${electionid} permanently cancelled`, event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('electionextended', (electionid, additionalMinutes, newEndtime, event) => {
        addEventLog('electionextended', `Election #${electionid} extended by ${additionalMinutes} mins`, event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('candidateadded', (electionid, candidateid, name, party, age, candidateAddress, event) => {
        addEventLog('candidateadded', `Candidate #${candidateid} (${name} — ${party}) added to Election #${electionid}`, event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('candidatewithdraw', (electionid, candidateid, event) => {
        addEventLog('candidatewithdraw', `Candidate #${candidateid} withdrawn from Election #${electionid}`, event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('kycStep1Submitted', (voter, idHash, docHash, docType, score, event) => {
        addEventLog('kycStep1Submitted', `Step 1 KYC (${docType}, Score ${score}/100) submitted by ${voter.slice(0, 6)}...${voter.slice(-4)}`, event);
        fetchGlobalData();
      });
      activeContract.on('kycStep2Approved', (voter, verifierAddr, idHash, event) => {
        addEventLog('kycStep2Approved', `Step 2 KYC approved for ${voter.slice(0, 6)}...${voter.slice(-4)}`, event);
        fetchGlobalData();
      });
      activeContract.on('kycRejected', (voter, verifierAddr, reason, event) => {
        addEventLog('kycRejected', `KYC rejected for ${voter.slice(0, 6)}...${voter.slice(-4)}: ${reason}`, event);
        fetchGlobalData();
      });
      activeContract.on('voterregistered', (voter, hashidentity, event) => {
        addEventLog('voterregistered', `Voter registered: ${voter.slice(0, 6)}...${voter.slice(-4)}`, event);
        fetchGlobalData();
      });
      activeContract.on('evtissued', (electionid, voter, event) => {
        addEventLog('evtissued', `1 EVT voting token issued to ${voter.slice(0, 6)}...${voter.slice(-4)}`, event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('votecasted', (electionid, voter, candidateid, event) => {
        addEventLog('votecasted', `Ballot cast for Candidate #${candidateid} by ${voter.slice(0, 6)}...${voter.slice(-4)}`, event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('declaredwinner', (electionid, totalwinners, event) => {
        addEventLog('declaredwinner', `Official results certified for Election #${electionid} (${totalwinners} winner(s))`, event);
        fetchElectionDetails(Number(electionid));
      });

      return () => {
        activeContract.removeAllListeners();
      };
    } catch (err) {
      console.warn('Event listener error:', err);
    }
  }, [contract, readContract, fetchGlobalData, fetchElectionDetails]);

  useEffect(() => {
    fetchGlobalData();
  }, [fetchGlobalData]);

  useEffect(() => {
    if (selectedElectionId > 0) {
      fetchElectionDetails(selectedElectionId);
      setSelectedCandidate(null);
    }
  }, [selectedElectionId, fetchElectionDetails]);

  // Unified Transaction Handler
  const handleTx = async (actionName, txPromise, onSuccessCallback) => {
    if (!account) {
      showNotification('error', 'Please connect your MetaMask wallet first.');
      return;
    }
    if (!contract || chainId !== SEPOLIA_CHAIN_ID) {
      showNotification('warning', 'Please switch your wallet to Sepolia Testnet first.');
      await switchToSepolia();
      return;
    }
    try {
      setActionLoading(actionName);
      const tx = await txPromise;
      showNotification('info', `Transaction dispatched (${tx.hash.slice(0, 10)}...). Awaiting Sepolia confirmation...`);
      const receipt = await tx.wait();
      showNotification('success', `${actionName} confirmed in block #${receipt.blockNumber}.`);
      if (onSuccessCallback) await onSuccessCallback(receipt, tx);
      await fetchGlobalData();
      if (selectedElectionId > 0) await fetchElectionDetails(selectedElectionId);
    } catch (err) {
      console.error(err);
      let reason = 'Transaction reverted or rejected.';
      if (err.reason) reason = err.reason;
      else if (err.data?.message) reason = err.data.message;
      else if (err.message) {
        if (err.message.includes('insufficient funds')) reason = 'Insufficient SepoliaETH balance to pay for gas.';
        else if (err.message.includes('user rejected action') || err.message.includes('ACTION_REJECTED')) reason = 'Transaction rejected in MetaMask.';
        else reason = err.message;
      }
      showNotification('error', `Transaction Failed: ${reason}`);
    } finally {
      setActionLoading('');
    }
  };

  // ADMIN HANDLERS
  const handleAddVerifier = () => {
    if (!ethers.isAddress(newVerifierAddr)) return showNotification('error', 'Enter a valid Ethereum address for the verifier.');
    handleTx('Authorize Verifier', contract.addverifier(newVerifierAddr), () => setNewVerifierAddr(''));
  };

  const handleRemoveVerifier = () => {
    if (!ethers.isAddress(removeVerifierAddr)) return showNotification('error', 'Enter a valid Ethereum address.');
    handleTx('Revoke Verifier', contract.removeverifier(removeVerifierAddr), () => setRemoveVerifierAddr(''));
  };

  const handleCreateElection = () => {
    if (!newElectionName.trim()) return showNotification('error', 'Enter an Election Title (e.g. University Senate Election 2026).');
    handleTx('Create Election Session', contract.createelcetionWithDetails(newElectionName.trim()), async () => {
      setNewElectionName('');
      const count = await contract.electioncount();
      setSelectedElectionId(Number(count));
    });
  };

  const handleAddCandidate = async () => {
    if (selectedElectionId <= 0) return showNotification('error', 'Select or create an election first.');
    if (!newCandidateName.trim()) return showNotification('error', 'Candidate full name is required.');
    if (!newCandidateParty.trim()) return showNotification('error', 'Political party / affiliation is required.');
    const ageNum = parseInt(newCandidateAge, 10);
    if (!ageNum || ageNum < 18) return showNotification('error', 'Candidate must be at least 18 years old.');
    if (!ethers.isAddress(newCandidateAddress)) return showNotification('error', 'Enter a valid candidate wallet address.');

    try {
      const isAlreadyCand = await contract.isCandidateRegistered(selectedElectionId, newCandidateAddress);
      if (isAlreadyCand) {
        return showNotification('error', 'Duplicate Blocked: This wallet address is already registered as a candidate in this election.');
      }
    } catch (e) {
      console.warn('Candidate pre-check error:', e);
    }

    handleTx(
      'Register Candidate',
      contract.addcandidateWithDetails(selectedElectionId, newCandidateName.trim(), newCandidateParty.trim(), ageNum, newCandidateAddress),
      () => {
        setNewCandidateName('');
        setNewCandidateParty('');
        setNewCandidateAge('');
        setNewCandidateAddress('');
      }
    );
  };

  const handleWithdrawCandidate = () => {
    const id = parseInt(withdrawCandidateId, 10);
    if (!id || id <= 0) return showNotification('error', 'Enter a valid numeric candidate ID.');
    handleTx('Withdraw Candidate', contract.withdrawcandidate(selectedElectionId, id), () => setWithdrawCandidateId(''));
  };

  const handleIssueEvt = () => {
    if (selectedElectionId <= 0) return showNotification('error', 'Select an election session first.');
    if (!ethers.isAddress(issueEvtVoterAddr)) return showNotification('error', 'Enter a valid voter wallet address.');
    handleTx('Issue EVT Ballot Token', contract.issuevoterevt(selectedElectionId, issueEvtVoterAddr), () => setIssueEvtVoterAddr(''));
  };

  const handleStartElection = () => {
    if (selectedElectionId <= 0) return showNotification('error', 'Select an election session first.');
    handleTx('Start Official Voting Window', contract.startelection(selectedElectionId));
  };

  const handlePauseElection = () => {
    if (selectedElectionId <= 0) return showNotification('error', 'Select an active election first.');
    handleTx('Pause Election Voting', contract.pauseelection(selectedElectionId));
  };

  const handleResumeElection = () => {
    if (selectedElectionId <= 0) return showNotification('error', 'Select a paused election first.');
    handleTx('Resume Election Voting', contract.resumeelection(selectedElectionId));
  };

  const handleCancelElection = () => {
    if (selectedElectionId <= 0) return showNotification('error', 'Select an election session first.');
    if (!window.confirm('Are you sure you want to permanently cancel this election?')) return;
    handleTx('Cancel Election Session', contract.cancelelection(selectedElectionId));
  };

  const handleExtendElection = () => {
    if (selectedElectionId <= 0) return showNotification('error', 'Select an election session first.');
    const mins = parseInt(extendMinutes, 10);
    if (!mins || mins <= 0 || mins > 1440) return showNotification('error', 'Enter valid minutes (1 to 1440).');
    handleTx(`Extend Election by ${mins} Minutes`, contract.extendElectionDuration(selectedElectionId, mins), () => setExtendMinutes('5'));
  };

  const handleCalculateWinner = () => {
    if (selectedElectionId <= 0) return showNotification('error', 'Select an election session first.');
    handleTx('Calculate & Certify Winner', contract.calculateWinner(selectedElectionId));
  };

  // VOTER ACTIONS
  const handleClaimEvt = () => {
    if (selectedElectionId <= 0) return showNotification('error', 'No election session selected.');
    if (!isRegisteredVoter || kycStatus !== 2) {
      return showNotification('error', 'Complete Two-Step KYC Verification before claiming an EVT ballot token.');
    }
    handleTx('Claim EVT Voting Token', contract.claimEVT(selectedElectionId));
  };

  const handleConfirmVoteSubmit = () => {
    if (!selectedCandidate) return;
    if (selectedElectionId <= 0) return showNotification('error', 'No active election selected.');
    if (!isRegisteredVoter || kycStatus !== 2) {
      setReviewVoteOpen(false);
      return showNotification('error', 'Voting Restricted: Complete Two-Step Identity Verification first.');
    }
    handleTx(
      `Cast Ballot for ${selectedCandidate.name}`,
      contract.vote(selectedElectionId, selectedCandidate.id),
      (receipt, tx) => {
        setReviewVoteOpen(false);
        setVoteReceipt({
          electionId: selectedElectionId,
          electionName: electionData?.name,
          candidateName: selectedCandidate.name,
          candidateParty: selectedCandidate.party,
          txHash: tx.hash,
          blockNumber: receipt.blockNumber,
          timestamp: new Date().toLocaleString()
        });
        setSelectedCandidate(null);
      }
    );
  };

  // Derived Election Metrics
  const isStarted = electionData && electionData.starttime > 0;
  const isEnded = electionData && electionData.endtime > 0 && nowTimestamp >= electionData.endtime;
  const isPaused = electionData && electionData.paused;
  const isCancelled = electionData && electionData.cancelled;
  const isRunning = isStarted && !isEnded && !isPaused && !isCancelled;
  const totalDuration = electionData && isStarted ? Math.max(600, electionData.endtime - electionData.starttime) : 600;
  const timeRemaining = electionData && isRunning ? Math.max(0, electionData.endtime - nowTimestamp) : 0;
  const minutesLeft = Math.floor(timeRemaining / 60);
  const secondsLeft = timeRemaining % 60;

  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const progressPercent = isRunning ? Math.min(1, timeRemaining / totalDuration) : isEnded ? 0 : 1;
  const strokeDashoffset = ringCircumference - progressPercent * ringCircumference;

  const activeElectionsCount = allElections.filter((e) => e.starttime > 0 && !e.cancelled && !e.paused && !e.resultdeclared && nowTimestamp < e.endtime).length;
  const totalCandidatesAll = allElections.reduce((acc, e) => acc + e.totalcandidates, 0);
  const totalVotesInSelected = candidatesList.reduce((acc, c) => acc + c.votes, 0);
  const currentNav = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];
  const currentStatusInfo = getElectionStatusInfo(electionData, nowTimestamp);

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${darkTheme ? 'civic-dark' : 'civic-light-bg'}`}>
      {/* MOBILE / TABLET NAVIGATION DRAWER */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          <div className="fixed inset-0 bg-[#10213A]/60 backdrop-blur-xs" onClick={() => setMobileNavOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#10213A] text-white h-full flex flex-col justify-between shadow-2xl">
            <div>
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center">
                    <Globe className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white leading-tight">International Voting</div>
                    <div className="text-[10px] text-slate-300">Sepolia Governance</div>
                  </div>
                </div>
                <button onClick={() => setMobileNavOpen(false)} className="text-slate-300 hover:text-white p-1" aria-label="Close navigation">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="p-3 space-y-1">
                {NAV_ITEMS.filter((item) => item.id !== 'admin' || isAdmin).map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActivePage(item.id); setMobileNavOpen(false); }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        active ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center space-x-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'kyc' && kycStatus === 1 && (
                        <span className="w-2 h-2 rounded-full bg-[#D97706]" title="Pending Review" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-4 border-t border-white/10 text-[11px] text-slate-300 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Network</span>
                <span className="text-emerald-400 font-semibold">Sepolia ({SEPOLIA_CHAIN_ID})</span>
              </div>
              <div className="font-mono text-[10px] text-slate-400 truncate">{CONTRACT_ADDRESS}</div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1: INSTITUTIONAL TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand & Mobile Menu Trigger */}
          <div className="flex items-center space-x-2.5 flex-shrink-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="xl:hidden header-icon-btn p-2 rounded-lg border border-[#E2E8F0] text-[#172033]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActivePage('home')}
              className="flex items-center space-x-2.5 text-left cursor-pointer group flex-shrink-0"
            >
              <div className="w-9 h-9 rounded-lg bg-[#10213A] flex items-center justify-center flex-shrink-0 shadow-sm group-hover:bg-[#18365B] transition">
                <Globe className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="whitespace-nowrap">
                <div className="brand-title text-sm font-bold text-[#10213A] tracking-tight leading-tight">
                  International Voting
                </div>
                <div className="text-[10px] font-medium text-[#667085] leading-tight hidden sm:block">
                  Sepolia Governance
                </div>
              </div>
            </button>
          </div>

          {/* Center: Institutional Horizontal Navigation (Desktop xl+) */}
          <nav className="hidden xl:flex items-center space-x-0.5">
            {NAV_ITEMS.filter((item) => item.id !== 'admin' || isAdmin).map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`px-2 py-1.5 rounded-lg text-[11px] 2xl:text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    active
                      ? 'header-nav-btn-active bg-[#2563EB] text-white shadow-xs'
                      : 'header-nav-btn text-[#667085] hover:text-[#10213A] hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Network Indicator, Refresh, Theme, Wallet */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            {/* Active Network Indicator */}
            <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] header-icon-btn text-[11px] font-semibold">
              <span className={`w-2 h-2 rounded-full ${chainId && chainId !== SEPOLIA_CHAIN_ID ? 'bg-[#D97706]' : 'bg-[#16A34A]'}`} />
              <span>{chainId && chainId !== SEPOLIA_CHAIN_ID ? 'Wrong Network' : 'Sepolia'}</span>
            </div>

            {account && chainId && chainId !== SEPOLIA_CHAIN_ID && (
              <button
                onClick={async () => {
                  const ok = await switchToSepolia();
                  if (ok) await connectWallet();
                }}
                className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-[#D97706] text-xs font-semibold flex items-center space-x-1 cursor-pointer"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Switch to Sepolia</span>
              </button>
            )}

            <button
              onClick={handleRefreshAll}
              disabled={isRefreshing}
              className="header-icon-btn p-2 rounded-lg border border-[#E2E8F0] text-[#667085] hover:text-[#2563EB] cursor-pointer transition"
              title="Refresh Blockchain State"
              aria-label="Refresh Blockchain State"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#2563EB]' : ''}`} />
            </button>

            <button
              onClick={() => setDarkTheme((prev) => !prev)}
              title={darkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle Theme"
              className="header-icon-btn p-2 rounded-lg border border-[#E2E8F0] text-[#667085] hover:text-[#2563EB] cursor-pointer transition"
            >
              {darkTheme ? <Sun className="w-4 h-4 text-[#D97706]" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Connected Wallet Profile & Switch / Sign Out Dropdown */}
            {account ? (
              <div className="relative">
                <button
                  onClick={() => setWalletMenuOpen((prev) => !prev)}
                  className="wallet-pill flex items-center space-x-2 bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 cursor-pointer hover:border-[#2563EB] transition"
                >
                  <div className="w-2 h-2 rounded-full bg-[#16A34A]" />
                  <div className="text-right leading-tight">
                    <div className="wallet-pill-addr text-xs font-mono font-bold text-[#10213A]">
                      {account.slice(0, 6)}...{account.slice(-4)}
                    </div>
                    <div className="text-[10px] font-semibold text-[#2563EB] hidden sm:block">{balance} ETH</div>
                  </div>
                </button>

                {walletMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl gov-card p-2 shadow-xl z-50 space-y-1 text-xs animate-fade-in">
                    <div className="px-3 py-2 border-b border-[#E2E8F0]">
                      <div className="text-[10px] uppercase font-bold text-[#667085]">Connected Wallet</div>
                      <div className="font-mono font-semibold text-[#10213A] break-all mt-0.5">{account}</div>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(account);
                        setWalletMenuOpen(false);
                        showNotification('success', 'Wallet address copied to clipboard.');
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#2563EB]/10 font-semibold flex items-center justify-between cursor-pointer"
                    >
                      <span>Copy Address</span>
                      <Check className="w-3.5 h-3.5 text-[#2563EB]" />
                    </button>
                    <button
                      onClick={handleSwitchWallet}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#2563EB]/10 font-semibold flex items-center justify-between cursor-pointer"
                    >
                      <span>Switch Wallet Account</span>
                      <RefreshCw className="w-3.5 h-3.5 text-[#2563EB]" />
                    </button>
                    <a
                      href={`https://sepolia.etherscan.io/address/${account}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setWalletMenuOpen(false)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#2563EB]/10 font-semibold flex items-center justify-between"
                    >
                      <span>View on Etherscan</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#667085]" />
                    </a>
                    <div className="border-t border-[#E2E8F0] pt-1">
                      <button
                        onClick={handleDisconnectWallet}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-500/10 text-[#DC2626] font-bold flex items-center justify-between cursor-pointer"
                      >
                        <span>Sign Out</span>
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={connectWallet}
                disabled={loading}
                className="btn-primary px-3.5 py-2 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
                <span>Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* TOAST NOTIFICATION */}
      {statusMsg.text && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-semibold shadow-sm animate-fade-in ${
              statusMsg.type === 'error'
                ? darkTheme ? 'bg-red-950/60 border-red-500/35 text-red-200' : 'bg-red-50 border-red-200 text-[#DC2626]'
                : statusMsg.type === 'success'
                ? darkTheme ? 'bg-green-950/60 border-green-500/35 text-green-200' : 'bg-green-50 border-green-200 text-[#16A34A]'
                : statusMsg.type === 'warning'
                ? darkTheme ? 'bg-amber-950/60 border-amber-500/35 text-amber-200' : 'bg-amber-50 border-amber-200 text-[#D97706]'
                : darkTheme ? 'bg-[#10213A] border-slate-600/40 text-slate-200' : 'bg-white border-[#E2E8F0] text-[#10213A]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              {statusMsg.type === 'error' ? <AlertCircle className="w-4 h-4 flex-shrink-0" /> : <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
              <span>{statusMsg.text}</span>
            </div>
            <button onClick={() => setStatusMsg({ type: '', text: '' })} className="ml-3 opacity-60 hover:opacity-100" aria-label="Dismiss notification">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* MAIN VIEWPORT */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8 animate-fade-in">

        {/* ==================== 0. INSTITUTIONAL HOME PAGE (8 SECTIONS) ==================== */}
        {activePage === 'home' && (
          <div className="space-y-12">
            {/* SECTION 2: PROFESSIONAL SPLIT-LAYOUT HERO */}
            <section className="gov-card p-6 sm:p-10 lg:p-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-[#2563EB]/10 border border-[#2563EB]/25 text-[11px] font-bold tracking-wider uppercase text-[#2563EB]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>SECURE BLOCKCHAIN GOVERNANCE</span>
                  </div>

                  <div className="space-y-3">
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] text-[#10213A]">
                      Democracy, Secured by Blockchain.
                    </h1>
                    <p className="text-sm sm:text-base text-[#667085] leading-relaxed max-w-xl">
                      A transparent and verifiable digital voting infrastructure designed for modern institutions, universities, and global organizations.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      onClick={() => setActivePage('elections')}
                      className="btn-primary px-6 py-3 rounded-lg text-sm flex items-center space-x-2 cursor-pointer"
                    >
                      <span>Explore Elections</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        const el = document.getElementById('how-it-works');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="btn-secondary px-6 py-3 rounded-lg text-sm cursor-pointer"
                    >
                      How It Works
                    </button>
                  </div>

                  {/* Trust Information Strip */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-[#E2E8F0] text-xs font-medium text-[#667085]">
                    <span className="inline-flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                      <span>Ethereum Sepolia Testnet</span>
                    </span>
                    <span className="inline-flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Blockchain Verified Transactions</span>
                    </span>
                    <span className="inline-flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#10213A]" />
                      <span>Transparent Election Records</span>
                    </span>
                  </div>
                </div>

                {/* Right: Custom Institutional Hero Illustration */}
                <div className="lg:col-span-5">
                  <div className="rounded-xl overflow-hidden border border-[#E2E8F0] shadow-md bg-[#F5F7FB]">
                    <img
                      src="/images/hero-democracy.jpg"
                      alt="Global Digital Democracy — Connected Network Nodes and Verified Ballot"
                      className="w-full h-auto object-cover aspect-[4/3] block"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 3: LIVE PLATFORM STATISTICS */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#667085]">Live Platform Statistics</h2>
                <span className="text-xs text-[#667085]">Synced with Sepolia Contract</span>
              </div>
              {initialLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="gov-card p-5 animate-pulse space-y-2">
                      <div className="h-3 w-24 bg-slate-200 rounded" />
                      <div className="h-7 w-16 bg-slate-200 rounded" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="gov-card p-5">
                    <div className="text-xs font-semibold text-[#667085]">Total Elections</div>
                    <div className="mt-2 text-2xl font-bold tabular-nums text-[#10213A]">{electionCount}</div>
                  </div>
                  <div className="gov-card p-5">
                    <div className="text-xs font-semibold text-[#667085]">Registered Voters</div>
                    <div className="mt-2 text-2xl font-bold tabular-nums text-[#10213A]">{verifiedVoterCount}</div>
                  </div>
                  <div className="gov-card p-5">
                    <div className="text-xs font-semibold text-[#667085]">Total Candidates</div>
                    <div className="mt-2 text-2xl font-bold tabular-nums text-[#10213A]">{totalCandidatesAll}</div>
                  </div>
                  <div className="gov-card p-5">
                    <div className="text-xs font-semibold text-[#667085]">Blockchain Network</div>
                    <div className="mt-2 text-base font-bold text-[#2563EB] flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                      <span>Sepolia ({SEPOLIA_CHAIN_ID})</span>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 4: CURRENT ELECTION SPOTLIGHT */}
            <section className="gov-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Current Election</div>
                  <h2 className="text-xl font-bold text-[#10213A] mt-0.5">
                    {electionData ? `#${electionData.id} — ${electionData.name}` : 'No Election Session Active'}
                  </h2>
                </div>
                {electionData && <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />}
              </div>

              {!electionData ? (
                <div className="py-6 text-center space-y-2">
                  <p className="text-sm text-[#667085]">No election records are currently loaded from the smart contract.</p>
                </div>
              ) : (
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 text-xs">
                    <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                      <div className="text-[11px] font-semibold text-[#667085]">Schedule</div>
                      <div className="mt-1 font-medium text-[#172033]">
                        {electionData.starttime > 0
                          ? `${new Date(electionData.starttime * 1000).toLocaleDateString()} — ${new Date(electionData.endtime * 1000).toLocaleDateString()}`
                          : 'Scheduled by Administrator'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                      <div className="text-[11px] font-semibold text-[#667085]">Registered Candidates</div>
                      <div className="mt-1 text-base font-bold tabular-nums text-[#10213A]">
                        {electionData.activecandidates} Active / {electionData.totalcandidates} Total
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                      <div className="text-[11px] font-semibold text-[#667085]">Voter Participation</div>
                      <div className="mt-1 text-base font-bold tabular-nums text-[#2563EB]">
                        {totalVotesInSelected} Vote{totalVotesInSelected === 1 ? '' : 's'} Cast
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setActivePage('candidates')}
                    className="btn-navy px-5 py-3 rounded-lg text-xs flex items-center justify-center space-x-2 cursor-pointer flex-shrink-0"
                  >
                    <span>View Election Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </section>

            {/* SECTION 5: PLATFORM CAPABILITIES */}
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-[#10213A]">Platform Capabilities</h2>
                <p className="text-xs text-[#667085] mt-1">Core institutional infrastructure powering verified digital elections.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  {
                    title: 'Secure Digital Voting',
                    desc: 'Transparent and immutable on-chain ballot casting.',
                    icon: Vote
                  },
                  {
                    title: 'Two-Step Identity Verification',
                    desc: 'Document verification and authorized verifier approval.',
                    icon: UserCheck
                  },
                  {
                    title: 'Real-Time Election Analytics',
                    desc: 'Monitor voter turnout and candidate vote distribution.',
                    icon: BarChart3
                  },
                  {
                    title: 'Blockchain Auditability',
                    desc: 'Verify election activity and transaction history.',
                    icon: History
                  }
                ].map((cap) => {
                  const CapIcon = cap.icon;
                  return (
                    <div key={cap.title} className="gov-card p-5 space-y-3">
                      <div className="w-10 h-10 rounded-lg bg-[#2563EB]/10 border border-[#2563EB]/20 flex items-center justify-center">
                        <CapIcon className="w-5 h-5 text-[#2563EB]" />
                      </div>
                      <h3 className="text-sm font-bold text-[#10213A]">{cap.title}</h3>
                      <p className="text-xs text-[#667085] leading-relaxed">{cap.desc}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 6: HOW IT WORKS */}
            <section id="how-it-works" className="gov-card p-6 sm:p-8 space-y-6">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Participation Workflow</div>
                <h2 className="text-xl font-bold text-[#10213A] mt-0.5">How It Works</h2>
                <p className="text-xs text-[#667085] mt-1">
                  All participants must satisfy identity verification and EVT ballot eligibility requirements enforced on-chain before casting a vote.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  {
                    step: '01',
                    title: 'Voter Registration',
                    desc: 'Connect your MetaMask wallet on Sepolia and prepare an official identity document (CNIC, Passport, or Driving License).'
                  },
                  {
                    step: '02',
                    title: 'Two-Step KYC Verification',
                    desc: 'Complete Step 1 document OCR scan and hash submission, followed by Step 2 on-chain approval from an Authorized Verifier.'
                  },
                  {
                    step: '03',
                    title: 'Ballot Token Eligibility & Voting',
                    desc: 'Claim your single non-transferable EVT ballot token once verified, review candidates, and cast one irreversible ballot.'
                  },
                  {
                    step: '04',
                    title: 'Transparent Results & Verification',
                    desc: 'Track tallies, inspect transaction hashes on Sepolia Etherscan, and view certified winners once the election concludes.'
                  }
                ].map((item) => (
                  <div key={item.step} className="p-4 rounded-xl bg-[#F5F7FB] border border-[#E2E8F0] space-y-2">
                    <div className="text-xs font-mono font-bold text-[#2563EB]">STEP {item.step}</div>
                    <h3 className="text-sm font-bold text-[#10213A]">{item.title}</h3>
                    <p className="text-xs text-[#667085] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 7: SECURITY & TRANSPARENCY */}
            <section className="gov-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#10213A]">Security &amp; Transparency Architecture</h2>
                  <p className="text-xs text-[#667085] mt-0.5">Verifiable governance controls enforced by the deployed V5 smart contract.</p>
                </div>
                <a
                  href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  <span>Inspect Contract on Etherscan</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {[
                  {
                    title: 'Blockchain-Based Voting Records',
                    desc: 'Ballot submissions and election state transitions are recorded on Ethereum Sepolia.'
                  },
                  {
                    title: 'Authorized Verifier Approval',
                    desc: 'Voter eligibility requires explicit on-chain attestation from an Admin-authorized Verifier.'
                  },
                  {
                    title: 'Wallet-Based Participation',
                    desc: 'Actions are signed directly by each participant’s MetaMask wallet without custodial intermediaries.'
                  },
                  {
                    title: 'Smart Contract Verification',
                    desc: 'Single-use EVT token burning prevents duplicate votes within the same election session.'
                  },
                  {
                    title: 'Publicly Inspectable Activity',
                    desc: 'Every election event, candidate tally, and transaction hash can be independently inspected on Sepolia Etherscan.'
                  }
                ].map((sec) => (
                  <div key={sec.title} className="p-4 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0] space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-[#2563EB]" />
                      <h3 className="font-bold text-[#10213A]">{sec.title}</h3>
                    </div>
                    <p className="text-[#667085] leading-relaxed">{sec.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

          {/* ==================== 1. OVERVIEW DASHBOARD ==================== */}
          {activePage === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-[#10213A]">Election Overview &amp; Telemetry</h1>
                  <p className="text-xs text-[#667085]">Real-time participation, turnout, and Sepolia contract activity.</p>
                </div>
                {electionCount > 0 && (
                  <select
                    value={selectedElectionId}
                    onChange={(e) => setSelectedElectionId(Number(e.target.value))}
                    className="gov-input h-9 py-1 px-3 text-xs font-semibold text-[#10213A] max-w-xs truncate whitespace-nowrap"
                    aria-label="Select Active Election"
                  >
                    {allElections.map((el) => (
                      <option key={el.id} value={el.id}>
                        #{el.id} — {el.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Role & KYC Status Strip */}
              <div className="gov-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-[#667085]">
                    Institutional Identity &amp; Role Status
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!account ? (
                      <span className="text-sm font-semibold text-[#667085]">Connect your wallet to access voting, 2-Step KYC verification or administration.</span>
                    ) : (
                      <>
                        {isAdmin && <StatusBadge label="Electoral Administrator" tone="navy" />}
                        {isVerifier && <StatusBadge label="Authorized KYC Verifier" tone="gold" />}
                        {isRegisteredVoter && kycStatus === 2 ? (
                          <StatusBadge label="2-Step Verified Voter" tone="success" />
                        ) : kycStatus === 1 ? (
                          <StatusBadge label="Step 1 KYC Pending Verifier" tone="gold" />
                        ) : kycStatus === 3 ? (
                          <StatusBadge label="KYC Rejected — Re-upload Required" tone="error" />
                        ) : (
                          <StatusBadge label="Unverified Citizen (ID Upload Required)" tone="slate" />
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(!isRegisteredVoter || kycStatus !== 2) && (
                    <button onClick={() => setActivePage('kyc')} className="btn-primary px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer">
                      <FileCheck2 className="w-4 h-4" />
                      <span>Complete 2-Step KYC</span>
                    </button>
                  )}
                  {account && isRegisteredVoter && kycStatus === 2 && voterEvtBalance === 0 && !userHasVoted && electionData && electionData.starttime === 0 && !electionData.cancelled && (
                    <button onClick={handleClaimEvt} disabled={actionLoading.length > 0} className="btn-navy px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer">
                      <HandCoins className="w-4 h-4 text-[#D97706]" />
                      <span>Claim 1 EVT Ballot Token</span>
                    </button>
                  )}
                  <button onClick={() => setActivePage('candidates')} className="btn-secondary px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer">
                    <span>Open Ballot Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 5 Executive KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="gov-card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Total Elections</span>
                    <Vote className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-2xl font-bold tabular-nums text-[#10213A]">{electionCount}</span>
                    <span className="text-[11px] font-semibold text-[#2563EB]">On-Chain</span>
                  </div>
                </div>
                <div className="gov-card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Active Elections</span>
                    <Radio className="w-3.5 h-3.5 text-[#16A34A]" />
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-2xl font-bold tabular-nums text-[#16A34A]">{activeElectionsCount}</span>
                    <span className="text-[11px] font-semibold text-[#667085]">Live</span>
                  </div>
                </div>
                <div className="gov-card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Verified Voters</span>
                    <UserCheck className="w-3.5 h-3.5 text-[#D97706]" />
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-2xl font-bold tabular-nums text-[#10213A]">{verifiedVoterCount}</span>
                    <span className="text-[11px] font-semibold text-[#D97706]">2-Step KYC</span>
                  </div>
                </div>
                <div className="gov-card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Votes Cast</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-2xl font-bold tabular-nums text-[#10213A]">{totalVotesInSelected}</span>
                    <span className="text-[11px] font-semibold text-[#667085]">Selected</span>
                  </div>
                </div>
                <div className="gov-card p-4 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Turnout</div>
                    <div className="mt-2 text-2xl font-bold tabular-nums text-[#10213A]">
                      {verifiedVoterCount > 0 ? Math.min(100, Math.round((totalVotesInSelected / verifiedVoterCount) * 100)) : 0}%
                    </div>
                  </div>
                  <svg className="w-11 h-11" viewBox="0 0 44 44">
                    <circle className="text-slate-600/25 stroke-current" strokeWidth="4" fill="transparent" r="18" cx="22" cy="22" />
                    <circle
                      className="progress-ring__circle text-[#2563EB] stroke-current"
                      strokeWidth="4"
                      strokeLinecap="round"
                      fill="transparent"
                      r="18"
                      cx="22"
                      cy="22"
                      style={{
                        strokeDasharray: 2 * Math.PI * 18,
                        strokeDashoffset: 2 * Math.PI * 18 * (1 - (verifiedVoterCount > 0 ? Math.min(1, totalVotesInSelected / verifiedVoterCount) : 0))
                      }}
                    />
                  </svg>
                </div>
              </div>

              {/* Real-Time Voting Progress Chart + Results Overview */}
              {candidatesList.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="gov-card p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                      <h3 className="text-sm font-bold text-[#10213A]">Real-Time Voting Progress</h3>
                      <span className="text-[11px] text-[#667085]">Candidate Vote Bars</span>
                    </div>
                    <div className="h-36 flex items-end justify-around gap-3 pt-4 px-2">
                      {candidatesList.slice(0, 6).map((c, idx) => {
                        const maxV = Math.max(1, ...candidatesList.map((x) => x.votes));
                        const barH = Math.max(12, Math.round((c.votes / maxV) * 100));
                        const barColors = ['bg-[#2563EB]', 'bg-[#38BDF8]', 'bg-[#D97706]', 'bg-[#16A34A]'];
                        return (
                          <div key={c.id} className="flex-1 flex flex-col items-center space-y-1.5">
                            <span className="text-[11px] font-mono font-bold tabular-nums text-[#10213A]">{c.votes}</span>
                            <div className="w-full max-w-[40px] bg-[#F5F7FB] rounded-t-md h-24 flex items-end overflow-hidden border border-[#E2E8F0]">
                              <div className={`w-full ${barColors[idx % barColors.length]} transition-all duration-500`} style={{ height: `${barH}%` }} />
                            </div>
                            <span className="text-[10px] font-semibold text-[#667085] truncate max-w-[80px]">{c.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="gov-card p-6 space-y-3">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                      <h3 className="text-sm font-bold text-[#10213A]">Results Overview</h3>
                      <span className="text-[11px] text-[#667085]">Share of Votes</span>
                    </div>
                    <div className="space-y-3 pt-1">
                      {candidatesList.slice(0, 4).map((c, idx) => {
                        const pct = totalVotesInSelected > 0 ? Math.round((c.votes / totalVotesInSelected) * 100) : 0;
                        const dotColors = ['bg-[#2563EB]', 'bg-[#38BDF8]', 'bg-[#D97706]', 'bg-[#16A34A]'];
                        return (
                          <div key={c.id} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="flex items-center space-x-2 font-semibold text-[#172033]">
                                <span className={`w-2.5 h-2.5 rounded-full ${dotColors[idx % dotColors.length]}`} />
                                <span>{c.name}</span>
                              </span>
                              <span className="font-mono font-bold tabular-nums text-[#10213A]">{pct}%</span>
                            </div>
                            <div className="w-full h-2 bg-[#F5F7FB] rounded-full overflow-hidden">
                              <div className={`h-full ${dotColors[idx % dotColors.length]}`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Active Session Spotlight + Recent Blockchain Events */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 gov-card p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                    <div>
                      <h2 className="text-base font-bold text-[#10213A]">Selected Election Session</h2>
                      <p className="text-xs text-[#667085]">Real-time countdown &amp; participation telemetry</p>
                    </div>
                    {electionData && <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />}
                  </div>

                  {!electionData ? (
                    <div className="py-10 text-center space-y-2">
                      <Vote className="w-8 h-8 text-[#667085] mx-auto" />
                      <div className="text-sm font-semibold text-[#10213A]">No Election Selected</div>
                      <p className="text-xs text-[#667085]">An Administrator can create Election #1 from the Admin Console.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="text-xl font-extrabold text-[#10213A]">
                          #{electionData.id} — {electionData.name}
                        </div>
                        <div className="text-xs text-[#667085]">
                          Candidates: <strong className="text-[#172033]">{electionData.activecandidates}</strong> active / {electionData.totalcandidates} total • Total Votes Cast: <strong className="text-[#2563EB]">{totalVotesInSelected}</strong>
                        </div>
                        {electionData.starttime > 0 && (
                          <div className="text-[11px] font-mono text-[#667085]">
                            Start: {new Date(electionData.starttime * 1000).toLocaleString()} | End: {new Date(electionData.endtime * 1000).toLocaleString()}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center space-x-3 bg-[#F5F7FB] px-4 py-3 rounded-xl border border-[#E2E8F0]">
                        <svg className="w-12 h-12" viewBox="0 0 54 54">
                          <circle className="text-slate-200 stroke-current" strokeWidth="4" fill="transparent" r={ringRadius} cx="27" cy="27" />
                          <circle
                            className={`progress-ring__circle stroke-current ${isPaused ? 'text-amber-500' : isCancelled ? 'text-[#DC2626]' : 'text-[#2563EB]'}`}
                            strokeWidth="4"
                            strokeLinecap="round"
                            fill="transparent"
                            r={ringRadius}
                            cx="27"
                            cy="27"
                            style={{ strokeDasharray: ringCircumference, strokeDashoffset }}
                          />
                        </svg>
                        <div>
                          <div className="text-[10px] uppercase font-bold text-[#667085]">Timer</div>
                          <div className="text-sm font-mono font-bold text-[#10213A]">
                            {isCancelled ? 'Cancelled' : isPaused ? 'Paused' : isRunning ? `${minutesLeft}m ${String(secondsLeft).padStart(2, '0')}s` : isEnded ? 'Ended' : '10m Ready'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Recent Audit Activity */}
                <div className="gov-card p-6 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                    <h2 className="text-base font-bold text-[#10213A]">Recent Chain Activity</h2>
                    <button onClick={() => setActivePage('audit')} className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer">
                      View All
                    </button>
                  </div>
                  {eventLogs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#667085]">
                      Listening to Sepolia contract events...
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                      {eventLogs.slice(0, 5).map((ev) => (
                        <div key={ev.id} className="p-2.5 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0] text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-[#2563EB] text-[10px]">{ev.name}</span>
                            <span className="text-[10px] text-[#667085]">{ev.time}</span>
                          </div>
                          <p className="text-[#172033] mt-0.5 leading-snug">{ev.data}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. ELECTIONS DIRECTORY ==================== */}
          {activePage === 'elections' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#10213A]">Electoral Sessions Registry</h2>
                  <p className="text-xs text-[#667085]">All elections deployed on Ethereum Sepolia (`{CONTRACT_ADDRESS.slice(0, 8)}...{CONTRACT_ADDRESS.slice(-6)}`)</p>
                </div>
                {isAdmin && (
                  <button onClick={() => setActivePage('admin')} className="btn-primary px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer">
                    <Plus className="w-4 h-4" />
                    <span>Create New Election</span>
                  </button>
                )}
              </div>

              {allElections.length === 0 ? (
                <div className="gov-card p-12 text-center space-y-3">
                  <Vote className="w-10 h-10 text-[#667085] mx-auto" />
                  <h3 className="text-base font-bold text-[#10213A]">No Elections Created Yet</h3>
                  <p className="text-xs text-[#667085]">Connect as Admin in the Admin Console to initialize Election #1.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {allElections.map((el) => {
                    const st = getElectionStatusInfo(el, nowTimestamp);
                    return (
                      <div key={el.id} className="gov-card p-6 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-mono font-bold text-[#2563EB]">ELECTION #{el.id}</span>
                              <h3 className="text-lg font-bold text-[#10213A]">{el.name}</h3>
                            </div>
                            <StatusBadge label={st.label} tone={st.tone} />
                          </div>
                          <p className="text-xs text-[#667085]">
                            Immutable on-chain ballot session enforcing 2-Step KYC verification and single-use EVT token burn.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#F5F7FB] border border-[#E2E8F0] text-xs">
                          <div>
                            <div className="text-[10px] uppercase font-bold text-[#667085]">Candidates</div>
                            <div className="font-bold text-[#10213A]">{el.activecandidates} Active / {el.totalcandidates} Total</div>
                          </div>
                          <div>
                            <div className="text-[10px] uppercase font-bold text-[#667085]">Schedule</div>
                            <div className="font-mono text-[11px] text-[#172033]">
                              {el.starttime === 0 ? 'Awaiting Start' : new Date(el.endtime * 1000).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2.5 pt-1">
                          <button
                            onClick={() => { setSelectedElectionId(el.id); setActivePage('candidates'); }}
                            className="flex-1 btn-primary py-2 rounded-lg text-xs cursor-pointer"
                          >
                            {st.label === 'Active' ? 'Participate / Vote' : 'View Candidates'}
                          </button>
                          <button
                            onClick={() => { setSelectedElectionId(el.id); setActivePage('results'); }}
                            className="px-4 py-2 btn-secondary rounded-lg text-xs cursor-pointer"
                          >
                            Results
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================== 3. CANDIDATES & VOTING INTERFACE ==================== */}
          {activePage === 'candidates' && (
            <div className="space-y-6">
              {/* Official Vote Receipt Banner */}
              {voteReceipt && (
                <div className="gov-card p-6 border-2 border-[#16A34A] bg-emerald-50/40 space-y-3 animate-fade-in">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-[#16A34A] text-white flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#10213A]">Official On-Chain Ballot Receipt</h3>
                        <p className="text-xs text-[#16A34A] font-semibold">
                          Your EVT token was burned and your ballot was permanently recorded on Ethereum Sepolia.
                        </p>
                      </div>
                    </div>
                    <button onClick={() => setVoteReceipt(null)} className="text-[#667085] hover:text-[#10213A]">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-xl bg-white border border-[#E2E8F0] text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#667085] block">Candidate &amp; Party</span>
                      <span className="font-bold text-[#10213A]">{voteReceipt.candidateName} ({voteReceipt.candidateParty})</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#667085] block">Confirmed Block</span>
                      <span className="font-mono font-bold text-[#10213A]">#{voteReceipt.blockNumber}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#667085] block">Transaction Explorer</span>
                      <a
                        href={`https://sepolia.etherscan.io/tx/${voteReceipt.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono font-semibold text-[#2563EB] hover:underline inline-flex items-center space-x-1"
                      >
                        <span>{voteReceipt.txHash.slice(0, 14)}...</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Eligibility & EVT Banner */}
              <div className="gov-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-[#10213A]">
                    {electionData ? `Election #${electionData.id}: ${electionData.name}` : 'Candidates Roster'}
                  </h2>
                  <p className="text-xs text-[#667085]">
                    Rule: 2-Step Verified Voter &rarr; 1 Non-Transferable EVT Token &rarr; 1 Immutable Vote
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <StatusBadge label={`EVT Balance: ${voterEvtBalance}`} tone={voterEvtBalance === 1 ? 'success' : 'slate'} />
                  {userHasVoted && <StatusBadge label="Ballot Submitted" tone="navy" />}
                  {account && isRegisteredVoter && kycStatus === 2 && voterEvtBalance === 0 && !userHasVoted && electionData && electionData.starttime === 0 && !electionData.cancelled && (
                    <button onClick={handleClaimEvt} disabled={actionLoading.length > 0} className="btn-primary px-4 py-2 rounded-lg text-xs cursor-pointer">
                      Claim 1 EVT Token
                    </button>
                  )}
                </div>
              </div>

              {(!account || !isRegisteredVoter || kycStatus !== 2) && (
                <div className="gov-card p-4 border-l-4 border-l-[#D97706] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <Lock className="w-4 h-4 text-[#D97706] flex-shrink-0" />
                    <span>
                      {!account
                        ? 'Connect your wallet and complete Two-Step Identity Verification to claim EVT and vote.'
                        : 'Two-Step Identity Verification is required before claiming EVT or casting a ballot.'}
                    </span>
                  </div>
                  <button onClick={() => setActivePage('kyc')} className="btn-primary px-3.5 py-1.5 rounded-lg text-xs cursor-pointer flex-shrink-0">
                    Open KYC Verification
                  </button>
                </div>
              )}

              {/* Candidate Cards */}
              {candidatesList.length === 0 ? (
                <div className="gov-card p-12 text-center space-y-2">
                  <Users className="w-9 h-9 text-[#667085] mx-auto" />
                  <div className="text-sm font-bold text-[#10213A]">No Candidates Registered Yet</div>
                  <p className="text-xs text-[#667085]">Administrator can register candidates before starting the election.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {candidatesList.map((cand) => {
                    const isSelected = selectedCandidate?.id === cand.id;
                    const canSelect = cand.active && isRunning && voterEvtBalance === 1 && !userHasVoted && isRegisteredVoter && kycStatus === 2;
                    return (
                      <div
                        key={cand.id}
                        onClick={() => { if (canSelect) setSelectedCandidate(cand); }}
                        className={`gov-card p-5 space-y-4 transition-all ${
                          canSelect ? 'cursor-pointer' : ''
                        } ${
                          isSelected ? 'ring-2 ring-[#2563EB] border-[#2563EB] bg-teal-50/20' : ''
                        } ${!cand.active ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm ${
                              isSelected ? 'bg-[#2563EB] text-white' : 'bg-[#10213A] text-white'
                            }`}>
                              {getInitials(cand.name)}
                            </div>
                            <div>
                              <h3 className="font-bold text-sm text-[#10213A]">{cand.name}</h3>
                              <p className="text-xs font-semibold text-[#2563EB]">{cand.party}</p>
                            </div>
                          </div>
                          {isSelected ? (
                            <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <StatusBadge label={cand.active ? `ID #${cand.id}` : 'Withdrawn'} tone={cand.active ? 'slate' : 'error'} />
                          )}
                        </div>

                        <div className="p-3 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0] text-xs space-y-1">
                          <div className="flex justify-between">
                            <span className="text-[#667085]">Age</span>
                            <span className="font-semibold text-[#172033]">{cand.age} yrs</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#667085]">Wallet</span>
                            <span className="font-mono text-[11px] text-[#172033]">
                              {cand.candidateAddress ? `${cand.candidateAddress.slice(0, 6)}...${cand.candidateAddress.slice(-4)}` : 'N/A'}
                            </span>
                          </div>
                          <div className="flex justify-between pt-1 border-t border-[#E2E8F0]">
                            <span className="text-[#667085]">On-Chain Votes</span>
                            <span className="font-bold text-[#10213A]">{cand.votes}</span>
                          </div>
                        </div>

                        {canSelect && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setSelectedCandidate(cand); setReviewVoteOpen(true); }}
                            className={`w-full py-2.5 rounded-lg text-xs font-bold cursor-pointer ${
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

              {/* REVIEW VOTE CONFIRMATION MODAL */}
              {reviewVoteOpen && selectedCandidate && (
                <div className="fixed inset-0 z-50 bg-[#10213A]/60 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl border border-[#E2E8F0] animate-fade-in">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                      <h3 className="text-base font-bold text-[#10213A]">Review &amp; Confirm Official Ballot</h3>
                      <button onClick={() => setReviewVoteOpen(false)} className="text-[#667085] hover:text-[#10213A]">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F5F7FB] border border-[#E2E8F0] space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#667085]">Election Session</span>
                        <span className="font-bold text-[#10213A]">#{electionData?.id} — {electionData?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#667085]">Selected Candidate</span>
                        <span className="font-bold text-[#2563EB]">{selectedCandidate.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#667085]">Affiliation / Party</span>
                        <span className="font-semibold text-[#172033]">{selectedCandidate.party}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#667085]">Token Burn</span>
                        <span className="font-semibold text-[#DC2626]">1 EVT (Irreversible)</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#667085]">
                      Once signed in MetaMask, your vote is permanently recorded on Ethereum Sepolia and cannot be changed.
                    </p>

                    <div className="flex space-x-3">
                      <button onClick={() => setReviewVoteOpen(false)} className="flex-1 py-2.5 btn-secondary rounded-lg text-xs cursor-pointer">
                        Cancel
                      </button>
                      <button
                        onClick={handleConfirmVoteSubmit}
                        disabled={actionLoading.length > 0}
                        className="flex-1 py-2.5 btn-primary rounded-lg text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        {actionLoading.includes('Cast Ballot') ? <Loader2 className="w-4 h-4 animate-spin" /> : <Vote className="w-4 h-4" />}
                        <span>Confirm &amp; Sign Vote</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== 4. VOTER REGISTRATION & TWO-STEP KYC ==================== */}
          {activePage === 'kyc' && (
            <IdentityVerificationPortal
              account={account}
              contract={contract}
              readContract={readContract}
              isVerifier={isVerifier}
              isRegisteredVoter={isRegisteredVoter}
              kycStatus={kycStatus}
              kycRecord={kycRecord}
              actionLoading={actionLoading}
              handleTx={handleTx}
              showNotification={showNotification}
            />
          )}

          {/* ==================== 5. ELECTION RESULTS & TRANSPARENCY ==================== */}
          {activePage === 'results' && (
            <div className="space-y-6">
              <div className="gov-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#10213A]">
                    {electionData ? `Results: ${electionData.name} (#${electionData.id})` : 'Election Results'}
                  </h2>
                  <p className="text-xs text-[#667085]">Verifiable on-chain vote distribution and official certification</p>
                </div>
                {electionData && <StatusBadge label={currentStatusInfo.label} tone={currentStatusInfo.tone} />}
              </div>

              {/* Winner Announcement (ONLY when certified on-chain) */}
              {electionData?.resultdeclared ? (
                <div className="gov-card p-6 border-2 border-[#D97706] bg-amber-50/30 space-y-3">
                  <div className="flex items-center space-x-2.5">
                    <Award className="w-6 h-6 text-[#D97706]" />
                    <h3 className="text-base font-bold text-[#10213A]">Official Certified Winner(s)</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {winnersList.map((w) => (
                      <div key={w.candidateId} className="p-4 rounded-xl bg-white border border-[#D97706]/50 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm text-[#10213A]">{w.name}</div>
                          <div className="text-xs text-[#2563EB] font-semibold">{w.party}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-extrabold text-[#10213A]">{w.votes}</div>
                          <div className="text-[10px] uppercase font-bold text-[#667085]">Votes</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="gov-card p-4 text-xs text-[#667085] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span>
                    {electionData && isEnded && !electionData.paused && !electionData.cancelled
                      ? 'Voting window has ended. Official winner certification is now ready.'
                      : 'Results will be certified once the active voting window concludes.'}
                  </span>
                  {electionData && isEnded && !electionData.paused && !electionData.cancelled && (
                    <button onClick={handleCalculateWinner} disabled={actionLoading.length > 0} className="btn-primary px-4 py-2 rounded-lg text-xs cursor-pointer">
                      Certify Winner Now
                    </button>
                  )}
                </div>
              )}

              {/* Candidate-wise Horizontal Bar Chart */}
              <div className="gov-card p-6 space-y-4">
                <h3 className="text-sm font-bold text-[#10213A] uppercase tracking-wider">Candidate Vote Distribution</h3>
                {candidatesList.length === 0 ? (
                  <p className="text-xs text-[#667085]">No candidate tally data available for this election.</p>
                ) : (
                  <div className="space-y-4">
                    {candidatesList.map((c) => {
                      const pct = totalVotesInSelected > 0 ? Math.round((c.votes / totalVotesInSelected) * 100) : 0;
                      return (
                        <div key={c.id} className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-bold text-[#10213A]">
                              {c.name} <span className="font-normal text-[#667085]">({c.party})</span>
                            </span>
                            <span className="font-mono font-bold text-[#2563EB]">{c.votes} votes ({pct}%)</span>
                          </div>
                          <div className="w-full h-3 bg-[#F5F7FB] rounded-full overflow-hidden border border-[#E2E8F0]">
                            <div className="h-full bg-[#2563EB] transition-all duration-500" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== 6. AUDIT HISTORY ==================== */}
          {activePage === 'audit' && (
            <div className="gov-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <div>
                  <h2 className="text-base font-bold text-[#10213A]">Blockchain Audit &amp; Event History</h2>
                  <p className="text-xs text-[#667085]">Live deduplicated Sepolia contract events</p>
                </div>
                <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#16A34A]">
                  <Radio className="w-3.5 h-3.5" />
                  <span>Listening</span>
                </span>
              </div>
              {eventLogs.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#667085]">
                  No new events captured in this browser session yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {eventLogs.map((ev) => (
                    <div key={ev.id} className="p-3.5 rounded-xl bg-[#F5F7FB] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-mono font-bold text-[#2563EB] mr-2">{ev.name}</span>
                        <span className="text-[#172033]">{ev.data}</span>
                      </div>
                      <div className="flex items-center space-x-3 text-[11px] text-[#667085]">
                        <span>{ev.time}</span>
                        {ev.txHash && (
                          <a href={`https://sepolia.etherscan.io/tx/${ev.txHash}`} target="_blank" rel="noreferrer" className="text-[#2563EB] hover:underline inline-flex items-center space-x-1">
                            <span>Tx</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== 7. ADMIN CONSOLE (ROLE-GATED) ==================== */}
          {activePage === 'admin' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 1. Election Lifecycle */}
                <div className="gov-card p-6 space-y-4">
                  <h3 className="text-base font-bold text-[#10213A] border-b border-[#E2E8F0] pb-2">1. Election Lifecycle Controls</h3>

                  <div className="flex space-x-2">
                    <input
                      type="text"
                      disabled={!isAdmin}
                      placeholder="New Election Title (e.g. Senate Election 2026)"
                      value={newElectionName}
                      onChange={(e) => setNewElectionName(e.target.value)}
                      className="flex-1 gov-input text-xs disabled:opacity-60"
                    />
                    <button onClick={handleCreateElection} disabled={!isAdmin || actionLoading.length > 0} className="btn-primary px-4 py-2 rounded-lg text-xs cursor-pointer">
                      Create
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                    <button
                      onClick={handleStartElection}
                      disabled={!isAdmin || !electionData || electionData.starttime > 0 || electionData.cancelled || electionData.activecandidates === 0 || actionLoading.length > 0}
                      className="btn-primary py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start</span>
                    </button>
                    {!electionData?.paused ? (
                      <button
                        onClick={handlePauseElection}
                        disabled={!isAdmin || !electionData || electionData.starttime === 0 || electionData.cancelled || isEnded || actionLoading.length > 0}
                        className="btn-secondary py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </button>
                    ) : (
                      <button onClick={handleResumeElection} disabled={!isAdmin || actionLoading.length > 0} className="btn-primary py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer">
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Resume</span>
                      </button>
                    )}
                    <button
                      onClick={handleCancelElection}
                      disabled={!isAdmin || !electionData || electionData.cancelled || electionData.resultdeclared || actionLoading.length > 0}
                      className="btn-danger py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                    <button
                      onClick={handleCalculateWinner}
                      disabled={!electionData || !isEnded || electionData.paused || electionData.cancelled || electionData.resultdeclared || actionLoading.length > 0}
                      className="btn-navy py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>Winner</span>
                    </button>
                  </div>

                  {/* Extend Duration */}
                  <div className="flex space-x-2 pt-2 border-t border-[#E2E8F0]">
                    <input
                      type="number"
                      min="1"
                      max="1440"
                      value={extendMinutes}
                      onChange={(e) => setExtendMinutes(e.target.value)}
                      placeholder="Minutes"
                      className="w-28 gov-input text-xs font-mono"
                    />
                    <button
                      onClick={handleExtendElection}
                      disabled={!isAdmin || !electionData || electionData.starttime === 0 || electionData.cancelled || electionData.resultdeclared || actionLoading.length > 0}
                      className="flex-1 btn-secondary py-2 rounded-lg text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Extend Duration (Minutes)</span>
                    </button>
                  </div>
                </div>

                {/* 2. Candidate Management */}
                <div className="gov-card p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#10213A] border-b border-[#E2E8F0] pb-2">2. Candidate Management</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="Candidate Full Name" value={newCandidateName} onChange={(e) => setNewCandidateName(e.target.value)} className="gov-input text-xs" />
                    <input type="text" placeholder="Political Party / Group" value={newCandidateParty} onChange={(e) => setNewCandidateParty(e.target.value)} className="gov-input text-xs" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="number" placeholder="Age (≥18)" value={newCandidateAge} onChange={(e) => setNewCandidateAge(e.target.value)} className="gov-input text-xs col-span-1" />
                    <input type="text" placeholder="Candidate Wallet (0x...)" value={newCandidateAddress} onChange={(e) => setNewCandidateAddress(e.target.value)} className="gov-input font-mono text-xs col-span-2" />
                  </div>
                  <button
                    onClick={handleAddCandidate}
                    disabled={!isAdmin || electionCount === 0 || (electionData && electionData.starttime > 0) || electionData?.cancelled || actionLoading.length > 0}
                    className="w-full btn-primary py-2.5 rounded-lg text-xs cursor-pointer"
                  >
                    Register Candidate
                  </button>
                  <div className="flex space-x-2 pt-2 border-t border-[#E2E8F0]">
                    <input type="number" placeholder="Candidate ID" value={withdrawCandidateId} onChange={(e) => setWithdrawCandidateId(e.target.value)} className="flex-1 gov-input text-xs" />
                    <button
                      onClick={handleWithdrawCandidate}
                      disabled={!isAdmin || electionCount === 0 || (electionData && electionData.starttime > 0) || actionLoading.length > 0}
                      className="btn-danger px-4 py-2 rounded-lg text-xs cursor-pointer"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>

                {/* 3. Verifier Management */}
                <div className="gov-card p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#10213A] border-b border-[#E2E8F0] pb-2">3. Verifier Authorization</h3>
                  <div className="flex space-x-2">
                    <input type="text" placeholder="Authorize Verifier 0x..." value={newVerifierAddr} onChange={(e) => setNewVerifierAddr(e.target.value)} className="flex-1 gov-input font-mono text-xs" />
                    <button onClick={handleAddVerifier} disabled={!isAdmin || actionLoading.length > 0} className="btn-primary px-4 py-2 rounded-lg text-xs cursor-pointer">
                      Authorize
                    </button>
                  </div>
                  <div className="flex space-x-2">
                    <input type="text" placeholder="Revoke Verifier 0x..." value={removeVerifierAddr} onChange={(e) => setRemoveVerifierAddr(e.target.value)} className="flex-1 gov-input font-mono text-xs" />
                    <button onClick={handleRemoveVerifier} disabled={!isAdmin || actionLoading.length > 0} className="btn-secondary px-4 py-2 rounded-lg text-xs text-[#DC2626] cursor-pointer">
                      Revoke
                    </button>
                  </div>
                </div>

                {/* 4. Manual EVT Issuance */}
                <div className="gov-card p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#10213A] border-b border-[#E2E8F0] pb-2">4. Issue EVT Voting Token</h3>
                  <p className="text-xs text-[#667085]">Issue 1 EVT token to a 2-Step Verified voter before voting begins.</p>
                  <div className="flex space-x-2">
                    <input type="text" placeholder="Verified Voter Address 0x..." value={issueEvtVoterAddr} onChange={(e) => setIssueEvtVoterAddr(e.target.value)} className="flex-1 gov-input font-mono text-xs" />
                    <button
                      onClick={handleIssueEvt}
                      disabled={!isAdmin || electionCount === 0 || (electionData && electionData.starttime > 0) || actionLoading.length > 0}
                      className="btn-navy px-4 py-2 rounded-lg text-xs cursor-pointer"
                    >
                      Issue 1 EVT
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 8. SETTINGS & SYSTEM INFO ==================== */}
          {activePage === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div className="gov-card p-6 space-y-4">
                <h2 className="text-base font-bold text-[#10213A] border-b border-[#E2E8F0] pb-3">Appearance &amp; Application Preferences</h2>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                  <div>
                    <div className="text-xs font-bold text-[#10213A]">Interface Theme</div>
                    <div className="text-[11px] text-[#667085]">Institutional Light theme is default; switch to Dark theme anytime.</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setDarkTheme(false)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${!darkTheme ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      Light
                    </button>
                    <button
                      onClick={() => setDarkTheme(true)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${darkTheme ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      Dark
                    </button>
                  </div>
                </div>
              </div>

              <div className="gov-card p-6 space-y-4">
                <h2 className="text-base font-bold text-[#10213A] border-b border-[#E2E8F0] pb-3">System &amp; Blockchain Configuration</h2>
                <div className="space-y-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                    <span className="font-bold text-[#667085]">Connected Wallet</span>
                    <span className="font-mono font-semibold text-[#10213A] break-all">{account || 'Not connected'}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                    <span className="font-bold text-[#667085]">Smart Contract (V5)</span>
                    <span className="font-mono font-semibold text-[#10213A] break-all">{CONTRACT_ADDRESS}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                    <span className="font-bold text-[#667085]">Target Network</span>
                    <span className="font-semibold text-[#10213A]">Ethereum Sepolia Testnet (Chain ID: {SEPOLIA_CHAIN_ID})</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                    <span className="font-bold text-[#667085]">Public RPC Endpoint</span>
                    <span className="font-mono text-[#172033] break-all">{SEPOLIA_RPC_URL}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
                    <span className="font-bold text-[#667085]">Electoral Administrator</span>
                    <span className="font-mono text-[#172033] break-all">{adminAddress || 'Loading from Sepolia...'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>

        {/* SECTION 8: COMPACT INSTITUTIONAL FOOTER */}
        <footer className="border-t border-[#E2E8F0] bg-[#10213A] text-slate-300 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-white font-bold text-sm">
                <Globe className="w-4 h-4 text-[#2563EB]" />
                <span>International Voting System</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Verifiable digital governance platform for universities, international committees, and institutions on Ethereum Sepolia.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">Platform Modules</div>
              <div className="grid grid-cols-2 gap-1.5">
                {['home', 'overview', 'elections', 'candidates', 'kyc', 'results', 'audit', 'settings'].map((pageId) => {
                  const navObj = NAV_ITEMS.find((n) => n.id === pageId);
                  return (
                    <button
                      key={pageId}
                      onClick={() => { setActivePage(pageId); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="text-left text-slate-400 hover:text-white transition cursor-pointer"
                    >
                      {navObj?.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">Network &amp; Contract</div>
              <div className="text-slate-400">Ethereum Sepolia Testnet (Chain ID: {SEPOLIA_CHAIN_ID})</div>
              <div className="font-mono text-[11px] text-slate-300 break-all">{CONTRACT_ADDRESS}</div>
              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 text-blue-400 hover:underline font-semibold"
              >
                <span>Verify on Sepolia Etherscan</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">Documentation &amp; Support</div>
              <button
                onClick={() => {
                  setActivePage('home');
                  setTimeout(() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }), 100);
                }}
                className="block text-slate-400 hover:text-white cursor-pointer"
              >
                Voter Participation Guide
              </button>
              <div className="text-slate-400">Support: governance@internationalvoting.edu.example</div>
              <div className="text-[11px] text-slate-500 pt-1">
                &copy; {new Date().getFullYear()} International Voting System
              </div>
            </div>
          </div>
        </footer>
    </div>
  );
}
