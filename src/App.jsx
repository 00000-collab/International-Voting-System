import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI, SEPOLIA_CHAIN_ID, SEPOLIA_RPC_URL } from './contracts/contractConfig.js';
import AppLayout from './components/AppLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import ElectionsPage from './pages/ElectionsPage.jsx';
import CandidatesPage from './pages/CandidatesPage.jsx';
import CastVotePage from './pages/CastVotePage.jsx';
import MyVotePage from './pages/MyVotePage.jsx';
import VoterRegistrationPage from './pages/VoterRegistrationPage.jsx';
import ElectionResultsPage from './pages/ElectionResultsPage.jsx';
import AuditHistoryPage from './pages/AuditHistoryPage.jsx';
import AdminConsolePage from './pages/AdminConsolePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import {
  LayoutDashboard,
  Vote,
  Users,
  UserCheck,
  ShieldCheck,
  ChartNoAxesCombined,
  History,
  Settings,
  Home,
  CheckSquare,
  FileBadge
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', headerTitle: 'International Governance Voting System', icon: Home },
  { id: 'overview', label: 'Overview', headerTitle: 'Election Overview', icon: LayoutDashboard },
  { id: 'elections', label: 'Elections', headerTitle: 'Elections', icon: Vote },
  { id: 'candidates', label: 'Candidates', headerTitle: 'Candidates', icon: Users },
  { id: 'kyc', label: 'Voter Registration', headerTitle: 'Voter Registration', icon: UserCheck },
  { id: 'vote', label: 'Cast Your Vote', headerTitle: 'Cast Your Vote', icon: CheckSquare },
  { id: 'myvote', label: 'My Vote', headerTitle: 'My Vote', icon: FileBadge },
  { id: 'results', label: 'Results', headerTitle: 'Official Election Results', icon: ChartNoAxesCombined },
  { id: 'audit', label: 'Audit History', headerTitle: 'Blockchain Audit Records', icon: History },
  { id: 'admin', label: 'Admin Console', headerTitle: 'Admin Console', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', headerTitle: 'Settings', icon: Settings }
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
  const getInitialPage = () => {
    const hash = (window.location.hash || '').replace('#', '').trim();
    return NAV_ITEMS.some((n) => n.id === hash) ? hash : 'home';
  };
  const [activePage, setActivePage] = useState(getInitialPage);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navigateTo = useCallback((pageId) => {
    setActivePage(pageId);
    window.location.hash = pageId;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = (window.location.hash || '').replace('#', '').trim();
      if (NAV_ITEMS.some((n) => n.id === hash)) setActivePage(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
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
  const [voteTxHash, setVoteTxHash] = useState('');
  const [voteTxStatus, setVoteTxStatus] = useState('');
  const [voteTxError, setVoteTxError] = useState('');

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

  // Listen to On-Chain Events + Hydrate Recent Historical Logs with Deduplication
  useEffect(() => {
    const activeContract = (contract && chainId === SEPOLIA_CHAIN_ID) ? contract : readContract;
    if (!activeContract) return;

    let cancelled = false;
    const seenTxHashes = new Set();

    const formatEventMessage = (name, args) => {
      switch (name) {
        case 'electioncreated':
          return `Election #${args[0]} ("${args[1]}") created on Sepolia`;
        case 'electionstart':
          return `Election #${args[0]} voting opened until ${new Date(Number(args[1]) * 1000).toLocaleTimeString()}`;
        case 'electionpaused':
          return `Election #${args[0]} paused by Administrator`;
        case 'electionresumed':
          return `Election #${args[0]} resumed; closes at ${new Date(Number(args[1]) * 1000).toLocaleTimeString()}`;
        case 'electioncancelled':
          return `Election #${args[0]} permanently cancelled`;
        case 'electionextended':
          return `Election #${args[0]} extended by ${args[1]} mins`;
        case 'candidateadded':
          return `Candidate #${args[1]} (${args[2]} — ${args[3]}) added to Election #${args[0]}`;
        case 'candidatewithdraw':
          return `Candidate #${args[1]} withdrawn from Election #${args[0]}`;
        case 'kycStep1Submitted':
          return `Step 1 KYC (${args[3]}, Score ${args[4]}/100) submitted by ${String(args[0]).slice(0, 6)}...${String(args[0]).slice(-4)}`;
        case 'kycStep2Approved':
          return `Step 2 KYC approved for ${String(args[0]).slice(0, 6)}...${String(args[0]).slice(-4)}`;
        case 'kycRejected':
          return `KYC rejected for ${String(args[0]).slice(0, 6)}...${String(args[0]).slice(-4)}: ${args[2]}`;
        case 'voterregistered':
          return `Voter registered: ${String(args[0]).slice(0, 6)}...${String(args[0]).slice(-4)}`;
        case 'evtissued':
          return `1 EVT voting token issued to ${String(args[1]).slice(0, 6)}...${String(args[1]).slice(-4)}`;
        case 'evtburned':
          return `1 EVT token burned by ${String(args[1]).slice(0, 6)}...${String(args[1]).slice(-4)} (Election #${args[0]})`;
        case 'votecasted':
          return `Ballot cast for Candidate #${args[2]} by ${String(args[1]).slice(0, 6)}...${String(args[1]).slice(-4)}`;
        case 'declaredwinner':
          return `Official results certified for Election #${args[0]} (${args[1]} winner(s))`;
        default:
          return `${name} event recorded`;
      }
    };

    const addEventLog = (name, data, eventPayload, extra = {}) => {
      const txHash = eventPayload?.log?.transactionHash || eventPayload?.transactionHash || '';
      const logIdx = eventPayload?.log?.index ?? eventPayload?.index ?? '';
      const blockNumber = eventPayload?.log?.blockNumber ?? eventPayload?.blockNumber ?? null;
      const uniqueKey = txHash ? `${txHash}-${logIdx}` : `${name}-${data}-${Math.floor(Date.now() / 3000)}`;

      if (seenTxHashes.has(uniqueKey)) return;
      seenTxHashes.add(uniqueKey);

      setEventLogs((prev) => {
        if (prev.some((p) => p.id === uniqueKey)) return prev;
        return [
          {
            id: uniqueKey,
            txHash,
            blockNumber,
            name,
            data,
            time: new Date().toLocaleTimeString(),
            ...extra
          },
          ...prev
        ].slice(0, 50);
      });
    };

    const loadHistoricalEvents = async () => {
      try {
        const rpcProvider = activeContract.runner?.provider;
        if (!rpcProvider) return;
        const latestBlock = await rpcProvider.getBlockNumber();
        const fromBlock = Math.max(0, latestBlock - 40000);
        const logs = await activeContract.queryFilter('*', fromBlock, latestBlock).catch(async () => {
          const fallbackFrom = Math.max(0, latestBlock - 5000);
          return activeContract.queryFilter('*', fallbackFrom, latestBlock);
        });
        if (cancelled || !Array.isArray(logs)) return;

        const parsed = logs
          .map((log) => {
            const name = log.fragment?.name || log.eventName;
            if (!name) return null;
            const args = log.args || [];
            const uniqueKey = `${log.transactionHash}-${log.index}`;
            seenTxHashes.add(uniqueKey);
            return {
              id: uniqueKey,
              txHash: log.transactionHash,
              blockNumber: log.blockNumber,
              logIndex: log.index,
              name,
              data: formatEventMessage(name, args),
              time: `Block #${log.blockNumber}`,
              electionId: args[0] !== undefined ? Number(args[0]) : undefined,
              voter: name === 'votecasted' ? String(args[1] || '') : undefined
            };
          })
          .filter(Boolean)
          .sort((a, b) => (b.blockNumber - a.blockNumber) || (b.logIndex - a.logIndex))
          .slice(0, 50);

        if (parsed.length > 0) {
          setEventLogs((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const merged = [...prev, ...parsed.filter((p) => !existingIds.has(p.id))];
            return merged
              .sort((a, b) => ((b.blockNumber || 0) - (a.blockNumber || 0)))
              .slice(0, 50);
          });
        }
      } catch (err) {
        console.warn('Historical event log sync skipped:', err);
      }
    };

    loadHistoricalEvents();

    try {
      activeContract.on('electioncreated', (electionid, name, event) => {
        addEventLog('electioncreated', formatEventMessage('electioncreated', [electionid, name]), event);
        fetchGlobalData();
      });
      activeContract.on('electionstart', (electionid, endtime, event) => {
        addEventLog('electionstart', formatEventMessage('electionstart', [electionid, endtime]), event);
        fetchElectionDetails(Number(electionid));
        fetchGlobalData();
      });
      activeContract.on('electionpaused', (electionid, event) => {
        addEventLog('electionpaused', formatEventMessage('electionpaused', [electionid]), event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('electionresumed', (electionid, newEndtime, event) => {
        addEventLog('electionresumed', formatEventMessage('electionresumed', [electionid, newEndtime]), event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('electioncancelled', (electionid, event) => {
        addEventLog('electioncancelled', formatEventMessage('electioncancelled', [electionid]), event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('electionextended', (electionid, additionalMinutes, newEndtime, event) => {
        addEventLog('electionextended', formatEventMessage('electionextended', [electionid, additionalMinutes, newEndtime]), event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('candidateadded', (electionid, candidateid, name, party, age, candidateAddress, event) => {
        addEventLog('candidateadded', formatEventMessage('candidateadded', [electionid, candidateid, name, party, age, candidateAddress]), event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('candidatewithdraw', (electionid, candidateid, event) => {
        addEventLog('candidatewithdraw', formatEventMessage('candidatewithdraw', [electionid, candidateid]), event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('kycStep1Submitted', (voter, idHash, docHash, docType, score, event) => {
        addEventLog('kycStep1Submitted', formatEventMessage('kycStep1Submitted', [voter, idHash, docHash, docType, score]), event);
        fetchGlobalData();
      });
      activeContract.on('kycStep2Approved', (voter, verifierAddr, idHash, event) => {
        addEventLog('kycStep2Approved', formatEventMessage('kycStep2Approved', [voter, verifierAddr, idHash]), event);
        fetchGlobalData();
      });
      activeContract.on('kycRejected', (voter, verifierAddr, reason, event) => {
        addEventLog('kycRejected', formatEventMessage('kycRejected', [voter, verifierAddr, reason]), event);
        fetchGlobalData();
      });
      activeContract.on('voterregistered', (voter, hashidentity, event) => {
        addEventLog('voterregistered', formatEventMessage('voterregistered', [voter, hashidentity]), event);
        fetchGlobalData();
      });
      activeContract.on('evtissued', (electionid, voter, event) => {
        addEventLog('evtissued', formatEventMessage('evtissued', [electionid, voter]), event);
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('votecasted', (electionid, voter, candidateid, event) => {
        addEventLog('votecasted', formatEventMessage('votecasted', [electionid, voter, candidateid]), event, {
          electionId: Number(electionid),
          voter: String(voter)
        });
        fetchElectionDetails(Number(electionid));
      });
      activeContract.on('declaredwinner', (electionid, totalwinners, event) => {
        addEventLog('declaredwinner', formatEventMessage('declaredwinner', [electionid, totalwinners]), event);
        fetchElectionDetails(Number(electionid));
      });

      return () => {
        cancelled = true;
        activeContract.removeAllListeners();
      };
    } catch (err) {
      console.warn('Event listener error:', err);
    }
  }, [contract, readContract, chainId, fetchGlobalData, fetchElectionDetails]);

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
  const handleTx = async (actionName, txPromise, onSuccessCallback, onSubmitted) => {
    if (!account) {
      showNotification('error', 'Please connect your MetaMask wallet first.');
      return { ok: false, reason: 'Wallet not connected' };
    }
    if (!contract || chainId !== SEPOLIA_CHAIN_ID) {
      showNotification('warning', 'Please switch your wallet to Sepolia Testnet first.');
      await switchToSepolia();
      return { ok: false, reason: 'Wrong network' };
    }
    try {
      setActionLoading(actionName);
      const tx = await txPromise;
      if (onSubmitted) onSubmitted(tx);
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
      return { ok: false, reason };
    } finally {
      setActionLoading('');
    }
    return { ok: true };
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

  const handleWithdrawCandidate = (candidateIdOverride) => {
    const id = parseInt(candidateIdOverride ?? withdrawCandidateId, 10);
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

  const handleConfirmVoteSubmit = async () => {
    if (!selectedCandidate) return;
    if (selectedElectionId <= 0) return showNotification('error', 'No active election selected.');
    if (!isRegisteredVoter || kycStatus !== 2) {
      setReviewVoteOpen(false);
      return showNotification('error', 'Voting Restricted: Complete Two-Step Identity Verification first.');
    }
    setReviewVoteOpen(false);
    setVoteTxStatus('pending');
    setVoteTxHash('');
    setVoteTxError('');
    const result = await handleTx(
      `Cast Ballot for ${selectedCandidate.name}`,
      contract.vote(selectedElectionId, selectedCandidate.id),
      (receipt, tx) => {
        setVoteTxStatus('success');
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
      },
      (tx) => {
        setVoteTxHash(tx.hash);
      }
    );
    if (!result?.ok) {
      setVoteTxStatus('error');
      setVoteTxError(result?.reason || 'Transaction rejected or reverted.');
    }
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
    <AppLayout
      navItems={NAV_ITEMS}
      activePage={activePage}
      currentNav={currentNav}
      onSelectPage={navigateTo}
      sidebarCollapsed={sidebarCollapsed}
      onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      mobileNavOpen={mobileNavOpen}
      setMobileNavOpen={setMobileNavOpen}
      isAdmin={isAdmin}
      kycStatus={kycStatus}
      account={account}
      chainId={chainId}
      balance={balance}
      loading={loading}
      isRefreshing={isRefreshing}
      darkTheme={darkTheme}
      walletMenuOpen={walletMenuOpen}
      setWalletMenuOpen={setWalletMenuOpen}
      onSwitchSepolia={async () => {
        const ok = await switchToSepolia();
        if (ok) await connectWallet();
      }}
      onRefresh={handleRefreshAll}
      onToggleTheme={() => setDarkTheme((prev) => !prev)}
      onConnectWallet={connectWallet}
      onSwitchWallet={handleSwitchWallet}
      onDisconnectWallet={handleDisconnectWallet}
      onCopyAddress={() => {
        navigator.clipboard?.writeText(account);
        setWalletMenuOpen(false);
        showNotification('success', 'Wallet address copied to clipboard.');
      }}
      statusMsg={statusMsg}
      onDismissNotification={() => setStatusMsg({ type: '', text: '' })}
    >
      {activePage === 'home' && (
        <HomePage onNavigate={navigateTo} onConnectWallet={connectWallet} account={account} />
      )}

      {activePage === 'overview' && (
        <OverviewPage
          initialLoading={initialLoading}
          account={account}
          isAdmin={isAdmin}
          isVerifier={isVerifier}
          isRegisteredVoter={isRegisteredVoter}
          kycStatus={kycStatus}
          voterEvtBalance={voterEvtBalance}
          userHasVoted={userHasVoted}
          electionCount={electionCount}
          activeElectionsCount={activeElectionsCount}
          verifiedVoterCount={verifiedVoterCount}
          totalVotesInSelected={totalVotesInSelected}
          allElections={allElections}
          selectedElectionId={selectedElectionId}
          onSelectElectionId={setSelectedElectionId}
          electionData={electionData}
          currentStatusInfo={currentStatusInfo}
          candidatesList={candidatesList}
          eventLogs={eventLogs}
          actionLoading={actionLoading}
          onClaimEvt={handleClaimEvt}
          onNavigate={navigateTo}
          onConnectWallet={connectWallet}
          isRunning={isRunning}
          isPaused={isPaused}
          isCancelled={isCancelled}
          isEnded={isEnded}
          minutesLeft={minutesLeft}
          secondsLeft={secondsLeft}
        />
      )}

      {activePage === 'elections' && (
        <ElectionsPage
          allElections={allElections}
          nowTimestamp={nowTimestamp}
          getElectionStatusInfo={getElectionStatusInfo}
          selectedElectionId={selectedElectionId}
          onSelectElectionId={setSelectedElectionId}
          isAdmin={isAdmin}
          onNavigate={navigateTo}
        />
      )}

      {activePage === 'candidates' && (
        <CandidatesPage
          electionData={electionData}
          currentStatusInfo={currentStatusInfo}
          candidatesList={candidatesList}
          allElections={allElections}
          selectedElectionId={selectedElectionId}
          onSelectElectionId={setSelectedElectionId}
          onNavigate={navigateTo}
        />
      )}

      {activePage === 'vote' && (
        <CastVotePage
          account={account}
          chainId={chainId}
          allElections={allElections}
          selectedElectionId={selectedElectionId}
          onSelectElectionId={setSelectedElectionId}
          electionData={electionData}
          currentStatusInfo={currentStatusInfo}
          candidatesList={candidatesList}
          voterEvtBalance={voterEvtBalance}
          userHasVoted={userHasVoted}
          isRegisteredVoter={isRegisteredVoter}
          kycStatus={kycStatus}
          isRunning={isRunning}
          minutesLeft={minutesLeft}
          secondsLeft={secondsLeft}
          selectedCandidate={selectedCandidate}
          setSelectedCandidate={setSelectedCandidate}
          reviewVoteOpen={reviewVoteOpen}
          setReviewVoteOpen={setReviewVoteOpen}
          voteReceipt={voteReceipt}
          setVoteReceipt={setVoteReceipt}
          voteTxHash={voteTxHash}
          voteTxStatus={voteTxStatus}
          voteTxError={voteTxError}
          setVoteTxStatus={setVoteTxStatus}
          actionLoading={actionLoading}
          onClaimEvt={handleClaimEvt}
          onConfirmVoteSubmit={handleConfirmVoteSubmit}
          onConnectWallet={connectWallet}
          onSwitchSepolia={async () => {
            const ok = await switchToSepolia();
            if (ok) await connectWallet();
          }}
          onNavigate={navigateTo}
        />
      )}

      {activePage === 'myvote' && (
        <MyVotePage
          account={account}
          isRegisteredVoter={isRegisteredVoter}
          kycStatus={kycStatus}
          voterEvtBalance={voterEvtBalance}
          userHasVoted={userHasVoted}
          electionData={electionData}
          currentStatusInfo={currentStatusInfo}
          voteReceipt={voteReceipt}
          eventLogs={eventLogs}
          onConnectWallet={connectWallet}
          onNavigate={navigateTo}
        />
      )}

      {activePage === 'kyc' && (
        <VoterRegistrationPage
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

      {activePage === 'results' && (
        <ElectionResultsPage
          electionCount={electionCount}
          allElections={allElections}
          selectedElectionId={selectedElectionId}
          onSelectElectionId={setSelectedElectionId}
          electionData={electionData}
          currentStatusInfo={currentStatusInfo}
          candidatesList={candidatesList}
          winnersList={winnersList}
          totalVotesInSelected={totalVotesInSelected}
          isEnded={isEnded}
          isAdmin={isAdmin}
          actionLoading={actionLoading}
          onCalculateWinner={handleCalculateWinner}
        />
      )}

      {activePage === 'audit' && <AuditHistoryPage eventLogs={eventLogs} />}

      {activePage === 'admin' && (
        <AdminConsolePage
          isAdmin={isAdmin}
          electionCount={electionCount}
          allElections={allElections}
          selectedElectionId={selectedElectionId}
          onSelectElectionId={setSelectedElectionId}
          electionData={electionData}
          currentStatusInfo={currentStatusInfo}
          candidatesList={candidatesList}
          isEnded={isEnded}
          actionLoading={actionLoading}
          newElectionName={newElectionName}
          setNewElectionName={setNewElectionName}
          extendMinutes={extendMinutes}
          setExtendMinutes={setExtendMinutes}
          newCandidateName={newCandidateName}
          setNewCandidateName={setNewCandidateName}
          newCandidateParty={newCandidateParty}
          setNewCandidateParty={setNewCandidateParty}
          newCandidateAge={newCandidateAge}
          setNewCandidateAge={setNewCandidateAge}
          newCandidateAddress={newCandidateAddress}
          setNewCandidateAddress={setNewCandidateAddress}
          withdrawCandidateId={withdrawCandidateId}
          setWithdrawCandidateId={setWithdrawCandidateId}
          newVerifierAddr={newVerifierAddr}
          setNewVerifierAddr={setNewVerifierAddr}
          removeVerifierAddr={removeVerifierAddr}
          setRemoveVerifierAddr={setRemoveVerifierAddr}
          issueEvtVoterAddr={issueEvtVoterAddr}
          setIssueEvtVoterAddr={setIssueEvtVoterAddr}
          onCreateElection={handleCreateElection}
          onStartElection={handleStartElection}
          onPauseElection={handlePauseElection}
          onResumeElection={handleResumeElection}
          onCancelElection={handleCancelElection}
          onExtendElection={handleExtendElection}
          onCalculateWinner={handleCalculateWinner}
          onAddCandidate={handleAddCandidate}
          onWithdrawCandidate={handleWithdrawCandidate}
          onAddVerifier={handleAddVerifier}
          onRemoveVerifier={handleRemoveVerifier}
          onIssueEvt={handleIssueEvt}
          onNavigate={navigateTo}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          darkTheme={darkTheme}
          setDarkTheme={setDarkTheme}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          account={account}
          balance={balance}
          chainId={chainId}
          adminAddress={adminAddress}
        />
      )}
    </AppLayout>
  );
}
