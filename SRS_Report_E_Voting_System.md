# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## International Governance Voting System (Decentralized Web3 Platform)

**Document Version:** 2.0  
**Last Updated:** December 14, 2026  
**Target Network:** Ethereum Sepolia Testnet (Chain ID: `11155111`)  
**Deployed Smart Contract:** `0x4D0e88dfCe7F7f774456eb5F3aAEf8A5A7b7AbF8`

---

## 1. Executive Summary & Project Overview

The **International Governance Voting System** is an institutional-grade, decentralized democratic governance platform deployed on the Ethereum Sepolia testnet. Traditional electronic voting systems suffer from single-point-of-failure vulnerabilities, central database tampering, administrative coercion, and opaque tallying.

This platform eliminates central trust by encoding election rules, candidate registration, two-step identity verification, ballot tokenomics, and winner certification directly into an immutable EVM smart contract (`InternationalVotingSystem.sol`). It enforces a zero-trust, role-segregated governance architecture comprising:

1. **Electoral Administrator (`onlyadmin`):** Manages election lifecycles (create, start, pause, resume, extend, cancel), registers/withdraws candidates, authorizes/revokes verifiers, and issues EVT tokens.
2. **Authorized Verifiers (`onlyverifier`):** Audit Step 1 citizen identity submissions and execute Step 2 on-chain approval (`approveKYC`) or rejection (`rejectKYC`).
3. **Verified Citizens (Voters):** Complete Two-Step KYC verification (browser OCR + authenticity forensics + verifier approval), claim or receive a single non-transferable Election Voting Token (`EVT`), and cast one verifiable on-chain ballot.

---

## 2. System Architecture & Technology Stack

```mermaid
flowchart TD
    subgraph ClientLayer ["Client & Interface Layer (Frontend SPA)"]
        UI["React 18 + Vite 5 SPA (11 Pages)"]
        Tailwind["Tailwind CSS v3 (Global Institutional Democracy UI)"]
        OCR["Tesseract.js OCR & Image Forensics (kycVerifier.js)"]
        EthersJS["ethers.js v6.13 (BrowserProvider + JsonRpcProvider)"]
    end

    subgraph WalletLayer ["Identity & Signer Layer"]
        MM["MetaMask Browser Extension (EIP-1193)"]
    end

    subgraph BlockchainLayer ["Decentralized Backend (Ethereum Sepolia Testnet)"]
        RPC["Sepolia RPC (ethereum-sepolia-rpc.publicnode.com)"]
        Contract["internationalvotingsystem.sol<br/>(0x4D0e88dfCe7F7f774456eb5F3aAEf8A5A7b7AbF8)"]
        Storage["EVM State Storage & Mappings"]
        EventLogs["EVM Event Logs (queryFilter + Live Listeners)"]
    end

    UI --> EthersJS
    UI --> OCR
    Tailwind --> UI
    EthersJS <--> MM
    MM <--> RPC
    RPC <--> Contract
    Contract --> Storage
    Contract --> EventLogs
```

### 2.1 Frontend Stack & Design System
- **Framework:** React 18 (`useState`, `useEffect`, `useCallback`, `useMemo`) with hash-based routing (`#home`, `#overview`, `#elections`, `#candidates`, `#kyc`, `#vote`, `#myvote`, `#results`, `#audit`, `#admin`, `#settings`).
- **Build Tool & Bundler:** Vite 5 (`vite.config.js`) with ESM production bundling (`dist/`).
- **Web3 Integration:** `ethers.js` v6.13.4 (`BrowserProvider` for MetaMask signing, `JsonRpcProvider` with JSON-RPC batching for read-only Sepolia state synchronization).
- **Identity & Document Forensics:** `tesseract.js` v7.0.0 + HTML5 Canvas pixel entropy/edge-sharpness analysis + binary header/EXIF photo-editor signature detection.
- **Design Identity (Global Institutional Democracy):**
  - Primary Institutional Navy: `#14243A` | Secondary Executive Blue: `#253F5B`
  - Governance Teal: `#17847C` | Official Heritage Gold: `#D5B875`
  - Light Surface: `#F5F6F8` / `#FFFFFF` | Dark Mode (`civic-dark`): `#0B1624` / `#14243A`
  - Typography: `Inter` (UI) and `JetBrains Mono` (hashes, addresses, block numbers, counters).

### 2.2 Smart Contract Stack
- **Language & Compiler:** Solidity `^0.8.20` (`contracts/InternationalVotingSystem.sol`).
- **Network:** Ethereum Sepolia Testnet (Chain ID: `11155111`).
- **Contract Address:** `0x4D0e88dfCe7F7f774456eb5F3aAEf8A5A7b7AbF8`.
- **Default Election Duration:** `Elcetionduration = 10 minutes` (extendable by admin up to `1440` minutes per call; paused time is automatically compensated on resume).

---

## 3. Core Roles & Access Control Matrix

| Role | Smart Contract Modifier / Guard | Authorized On-Chain Actions |
| :--- | :--- | :--- |
| **Electoral Administrator** | `onlyadmin` (`msg.sender == admin`) | `createelcetionWithDetails`, `createelcetion`, `addcandidateWithDetails`, `addcandidate`, `withdrawcandidate`, `addverifier`, `removeverifier`, `issuevoterevt`, `startelection`, `pauseelection`, `resumeelection`, `extendElectionDuration`, `cancelelection` |
| **Authorized Verifier** | `onlyverifier` (`verifiers[msg.sender]`) | `approveKYC(_voter)`, `rejectKYC(_voter, _reason)`, `Registeredvoter(_voter, _hashidentity)` |
| **Citizen / Voter** | Public / Verified (`KYCStatus.Verified`) | `submitKYC(...)` (Step 1), `claimEVT(_electionid)` (pre-start), `vote(_electionid, _candidateid)` (active window) |
| **Public / Auditor** | View / Permissionless | `calculateWinner(_electionid)` (after `endtime`), read `election`, `candidates`, `winners`, `kycRecords`, and query Sepolia event logs |

### Role Segregation Safeguards
- The **Admin** cannot approve KYC, register voters directly without Step 1 KYC, cast votes on behalf of citizens, or alter existing vote counts.
- **Verifiers** cannot create elections, add candidates, issue EVT tokens, or start/pause elections.
- **Voters** hold at most `1` non-transferable `EVT` per election, which is atomically burned (`evtbalance = 0`) when `vote()` executes.

---

## 4. Functional Modules & Application Pages

1. **Home (`#home` — `HomePage.jsx`):** Institutional landing page with governance overview, security and transparency pillars, 4-step participation guide, and direct `Connect Wallet` / `Explore Elections` actions.
2. **Overview (`#overview` — `OverviewPage.jsx`):** Executive dashboard displaying election selector, user identity/role badges, 4 on-chain KPI cards (Total Elections, Active Elections, Verified Voters, Votes Cast), candidate vote distribution bars, and recent Sepolia activity.
3. **Elections (`#elections` — `ElectionsPage.jsx`):** Searchable, filterable (`All`, `Upcoming`, `Active`, `Completed`) election table with paginated `DataTable`, inline election detail drawer, and direct links to ballot and results.
4. **Candidates (`#candidates` — `CandidatesPage.jsx`):** Profile cards (`CandidateCard`) showing candidate name, party/affiliation, age, wallet address, active/withdrawn badge, and on-chain vote tally.
5. **Voter Registration (`#kyc` — `VoterRegistrationPage.jsx` & `IdentityVerificationPortal.jsx`):**
   - **Step 1 (Citizen):** Document type selection (`CNIC`, `Passport`, `Driving License`), input validation, resolution/aspect check, binary editor-tampering scan, pixel texture/edge forensics, and `Tesseract.js` OCR verification (`score >= 60` required). Submits `identityHash`, `documentHash`, `docType`, and `authenticityScore` via `submitKYC()`.
   - **Step 2 (Verifier):** Pending KYC queue (`getPendingKycCount`, `pendingKycWallets`, `kycRecords`), manual wallet lookup, verifier attestation checkbox, and `approveKYC()` / `rejectKYC()`.
6. **Cast Your Vote (`#vote` — `CastVotePage.jsx`):**
   - Guided 8-point eligibility checklist (Wallet connected, Sepolia 11155111, Verified voter, Election loaded, Election active, `EVT == 1`, `hasvoted == false`, Active candidates available).
   - Candidate selection -> `ConfirmationModal` ballot review -> MetaMask signature via `vote(electionId, candidateId)` -> `TransactionModal` pending/error/success tracking -> Confirmed on-chain receipt with Sepolia Etherscan link.
7. **My Vote (`#myvote` — `MyVotePage.jsx`):** Displays voter registration, KYC status, EVT balance, `hasvoted` status, current session receipt, and historical `votecasted` transaction lookup (respecting contract ballot privacy).
8. **Results (`#results` — `ElectionResultsPage.jsx`):** On-chain vote totals, certification status, official winner banner with multi-winner tie detection (`Official Certified Tie — Joint Winners`), zero-vote certification handling, and Admin `Certify Winner Now` trigger (`calculateWinner`).
9. **Audit History (`#audit` — `AuditHistoryPage.jsx`):** Combines historical Sepolia `queryFilter` logs with live contract event listeners, deduplicated by `txHash-logIndex`, with event-type filtering, search, block number links, and Etherscan transaction links.
10. **Admin Console (`#admin` — `AdminConsolePage.jsx`):** Role-gated workspace with election selector, lifecycle controls (Create, Start, Pause, Resume, Extend, Cancel via `ConfirmationModal`, Certify), candidate registration/withdrawal with quick-withdraw list, verifier authorization/revocation, and manual EVT issuance.
11. **Settings (`#settings` — `SettingsPage.jsx`):** Light/Dark theme switcher, expanded/compact sidebar layout toggle, connected wallet summary, and Sepolia contract/RPC/administrator inspection.

---

## 5. End-to-End Voting & Verification Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Electoral Admin
    actor Verifier as Authorized Verifier
    actor Voter as Citizen (Voter)
    participant OCR as Browser OCR & Forensics
    participant Contract as Smart Contract (Sepolia)

    Admin->>Contract: createelcetionWithDetails("Election Name")
    Admin->>Contract: addcandidateWithDetails(id, name, party, age, wallet)
    Admin->>Contract: addverifier(verifierAddress)

    Voter->>OCR: Upload CNIC / Passport / Driving License
    OCR-->>Voter: Score >= 60 + identityHash + documentHash
    Voter->>Contract: submitKYC(idHash, docHash, docType, score)
    Verifier->>Contract: approveKYC(voterWallet)
    Note over Contract: status = Verified<br/>registeredvoters[voter] = true

    Voter->>Contract: claimEVT(electionId) [or Admin issuevoterevt]
    Note over Contract: evtbalance[electionId][voter] = 1

    Admin->>Contract: startelection(electionId)
    Note over Contract: starttime = block.timestamp<br/>endtime = starttime + 10 mins

    Voter->>Contract: vote(electionId, candidateId)
    Note over Contract: Burns 1 EVT, sets hasvoted = true,<br/>increments candidate.votes, emits votecasted

    Note over Contract: block.timestamp >= endtime
    Admin->>Contract: calculateWinner(electionId)
    Note over Contract: Resolves highest votes & ties,<br/>sets resultdeclared = true
```

---

## 6. Security Architecture & Threat Mitigation

| Threat Vector | Mitigation in Implemented System |
| :--- | :--- |
| **Double Voting** | Atomic check-and-burn: `require(evtbalance == 1)`, `require(!hasvoted)`, followed by `evtbalance = 0` and `hasvoted = true` in `vote()`. |
| **Duplicate Identity / Sybil Attack** | Unique `bytes32` `identityHash` and `documentHash` enforced via `usedidentity` and `usedDocumentHash` mappings; duplicate candidate wallet blocked via `isCandidateRegistered`. |
| **Fake / Edited ID Documents** | Client-side binary header scan for image-editor signatures (Photoshop, GIMP, Canva, etc.), pixel entropy/edge check, and `Tesseract.js` OCR text match (`score >= 60`) plus human verifier Step 2 attestation. |
| **Administrative Vote Tampering** | Smart contract exposes no function to modify `candidate.votes` or reset `hasvoted`. |
| **Late or Cancelled Ballots** | `vote()` enforces `block.timestamp < e.endtime`, `!e.paused`, `!e.cancelled`, and `!e.resultdeclared`. |
| **Ballot Token Transfer / Buying** | `evtbalance` is an internal non-transferable mapping (`uint256`), not an ERC-20 token. |

---

## 7. Smart Contract Events Audited

The frontend subscribes to and queries all 16 contract events on Ethereum Sepolia:
`electioncreated`, `electionstart`, `electionpaused`, `electionresumed`, `electionextended`, `electioncancelled`, `candidateadded`, `candidatewithdraw`, `verifieradded`, `verifierremoved`, `kycStep1Submitted`, `kycStep2Approved`, `kycRejected`, `voterregistered`, `evtissued`, `evtburned`, `votecasted`, `declaredwinner`.

---

## 8. Repository File Structure

```
F:\SolidityProjects\internationalvoting\
├── contracts/
│   └── InternationalVotingSystem.sol       # Deployed Solidity ^0.8.20 smart contract
├── public/images/                          # Institutional hero imagery
├── src/
│   ├── App.jsx                             # Web3 provider/contract state, event sync, routing
│   ├── index.css                           # Institutional design tokens & dark-mode rules
│   ├── contracts/
│   │   ├── contractConfig.js               # Sepolia address, Chain ID, RPC URL, ABI
│   │   └── internationalvotingsystem.json  # Contract compilation artifact
│   ├── utils/
│   │   └── kycVerifier.js                  # OCR + pixel/EXIF document forensics
│   ├── components/                         # 18 reusable UI & modal components
│   └── pages/                              # 11 full-featured application pages
├── SRS_Report_E_Voting_System.md           # Updated Markdown SRS (v2.0)
├── SRS_Report_International_E_Voting_System.pdf # Generated PDF SRS report
├── package.json                            # React 18, Vite 5, Ethers v6, Tailwind v3, Tesseract.js v7
└── vercel.json                             # SPA rewrite configuration for Vercel
```

---

## 9. Verification & Build Summary
- **Production Build:** Verified via `vite build` (exit code `0`, generating optimized `dist/` assets).
- **Live Functional QA:** Verified all routes (`#home` through `#settings`), Sepolia read-only contract synchronization, historical + live audit log filtering/pagination, Light/Dark theme switching, and responsive desktop/mobile (`390px`) layouts with zero console errors.
