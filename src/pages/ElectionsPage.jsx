import React, { useState, useMemo } from 'react';
import { Search, Plus, Vote, ArrowRight, X } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function ElectionsPage({
  allElections,
  nowTimestamp,
  getElectionStatusInfo,
  selectedElectionId,
  onSelectElectionId,
  isAdmin,
  onNavigate
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailElection, setDetailElection] = useState(null);

  const filteredElections = useMemo(() => {
    return allElections.filter((el) => {
      const st = getElectionStatusInfo(el, nowTimestamp).label;
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Upcoming' && st === 'Upcoming') ||
        (statusFilter === 'Active' && (st === 'Active' || st === 'Paused')) ||
        (statusFilter === 'Completed' && (st === 'Ended' || st === 'Certified' || st === 'Cancelled'));
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q || el.name.toLowerCase().includes(q) || String(el.id) === q;
      return matchesStatus && matchesSearch;
    });
  }, [allElections, statusFilter, searchQuery, nowTimestamp, getElectionStatusInfo]);

  const columns = [
    {
      key: 'id',
      label: 'ID',
      render: (el) => <span className="font-mono font-bold text-[#17847C]">#{el.id}</span>
    },
    {
      key: 'name',
      label: 'Election Title',
      render: (el) => (
        <div>
          <div className="font-bold text-[#14243A]">{el.name}</div>
          <div className="text-[11px] text-[#718096]">On-chain Sepolia ballot session</div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (el) => {
        const st = getElectionStatusInfo(el, nowTimestamp);
        return <StatusBadge label={st.label} tone={st.tone} />;
      }
    },
    {
      key: 'candidates',
      label: 'Candidates',
      render: (el) => (
        <span className="font-semibold tabular-nums text-[#182638]">
          {el.activecandidates} / {el.totalcandidates}
        </span>
      )
    },
    {
      key: 'schedule',
      label: 'Schedule',
      render: (el) => (
        <span className="text-[11px] font-mono text-[#718096]">
          {el.starttime === 0 ? 'Awaiting Start' : new Date(el.endtime * 1000).toLocaleString()}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (el) => (
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setDetailElection(el)}
            className="btn-secondary px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap cursor-pointer"
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectElectionId(el.id);
              onNavigate('vote');
            }}
            className="btn-primary px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap cursor-pointer"
          >
            Cast Vote
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Election Management"
        description="Search, filter, inspect, and switch between on-chain election sessions."
        actions={
          isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="btn-primary px-3.5 py-2 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Election</span>
            </button>
          )
        }
      />

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search elections by title or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full gov-input !pl-9"
            style={{ paddingLeft: '2.25rem' }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Upcoming', 'Active', 'Completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                statusFilter === tab ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Dedicated Election Detail Panel */}
      {detailElection && (
        <div className="gov-card p-5 space-y-3 border-l-4 border-l-[#17847C]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono font-bold text-[#17847C]">ELECTION DETAIL • #{detailElection.id}</div>
              <h3 className="text-base font-bold text-[#14243A]">{detailElection.name}</h3>
            </div>
            <button
              type="button"
              onClick={() => setDetailElection(null)}
              className="p-1 text-[#718096] hover:text-[#14243A] cursor-pointer"
              aria-label="Close details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <div className="text-[10px] uppercase font-bold text-[#718096]">Status</div>
              <div className="mt-1">
                <StatusBadge
                  label={getElectionStatusInfo(detailElection, nowTimestamp).label}
                  tone={getElectionStatusInfo(detailElection, nowTimestamp).tone}
                />
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <div className="text-[10px] uppercase font-bold text-[#718096]">Candidates</div>
              <div className="mt-1 font-bold text-[#14243A]">
                {detailElection.activecandidates} Active / {detailElection.totalcandidates} Total
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <div className="text-[10px] uppercase font-bold text-[#718096]">Start Time</div>
              <div className="mt-1 font-mono text-[11px] text-[#182638]">
                {detailElection.starttime > 0 ? new Date(detailElection.starttime * 1000).toLocaleString() : 'Not Started'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F5F6F8] border border-[#E3E8EF]">
              <div className="text-[10px] uppercase font-bold text-[#718096]">End Time</div>
              <div className="mt-1 font-mono text-[11px] text-[#182638]">
                {detailElection.endtime > 0 ? new Date(detailElection.endtime * 1000).toLocaleString() : 'Pending Start'}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onSelectElectionId(detailElection.id);
                onNavigate('vote');
              }}
              className="btn-primary px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <Vote className="w-3.5 h-3.5" />
              <span>Cast Your Vote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectElectionId(detailElection.id);
                onNavigate('results');
              }}
              className="btn-secondary px-4 py-2 rounded-lg text-xs cursor-pointer"
            >
              View Official Results
            </button>
          </div>
        </div>
      )}

      {/* Elections Table */}
      <DataTable
        columns={columns}
        data={filteredElections}
        pageSize={6}
        emptyText="No elections match the current search or filter."
      />
    </div>
  );
}
