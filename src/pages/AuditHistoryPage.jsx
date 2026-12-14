import React, { useState, useMemo } from 'react';
import { Search, Radio, ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function AuditHistoryPage({ eventLogs }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('All');

  const eventTypes = useMemo(() => {
    const unique = Array.from(new Set(eventLogs.map((e) => e.name)));
    return ['All', ...unique];
  }, [eventLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return eventLogs.filter((ev) => {
      const matchesType = eventFilter === 'All' || ev.name === eventFilter;
      const matchesQuery =
        !q ||
        ev.name.toLowerCase().includes(q) ||
        ev.data.toLowerCase().includes(q) ||
        (ev.txHash && ev.txHash.toLowerCase().includes(q));
      return matchesType && matchesQuery;
    });
  }, [eventLogs, eventFilter, searchQuery]);

  const columns = [
    {
      key: 'name',
      label: 'Event Type',
      render: (ev) => <StatusBadge label={ev.name} tone="royal" />
    },
    {
      key: 'data',
      label: 'Activity & Wallet / Details',
      render: (ev) => <span className="text-[#182638] font-medium">{ev.data}</span>
    },
    {
      key: 'blockNumber',
      label: 'Block',
      render: (ev) =>
        ev.blockNumber ? (
          <a
            href={`https://sepolia.etherscan.io/block/${ev.blockNumber}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[11px] font-semibold text-[#14243A] hover:text-[#17847C] hover:underline whitespace-nowrap"
          >
            #{ev.blockNumber}
          </a>
        ) : (
          <span className="font-mono text-[11px] text-[#718096] whitespace-nowrap">{ev.time}</span>
        )
    },
    {
      key: 'status',
      label: 'Status',
      render: () => <StatusBadge label="Confirmed" tone="success" />
    },
    {
      key: 'txHash',
      label: 'Transaction',
      render: (ev) =>
        ev.txHash ? (
          <a
            href={`https://sepolia.etherscan.io/tx/${ev.txHash}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center space-x-1 font-mono text-[11px] font-semibold text-[#17847C] hover:underline"
          >
            <span>{ev.txHash.slice(0, 10)}...</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-[11px] text-[#718096]">Live Event</span>
        )
    }
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Blockchain Audit Records"
        description="Live deduplicated Ethereum Sepolia smart contract events and transaction explorer links."
        actions={
          <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#198754] px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70">
            <Radio className="w-3.5 h-3.5" />
            <span>Listening Live</span>
          </span>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by tx hash, wallet, or details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full gov-input !pl-9"
            style={{ paddingLeft: '2.25rem' }}
          />
        </div>

        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="gov-input h-9 py-1 px-3 text-xs font-semibold text-[#14243A] max-w-[200px]"
          aria-label="Filter by Event Type"
        >
          {eventTypes.map((t) => (
            <option key={t} value={t}>
              {t === 'All' ? 'All Event Types' : t}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={filteredLogs}
        pageSize={7}
        emptyText={
          eventLogs.length > 0
            ? 'No events match the current search or filter.'
            : 'No contract events captured in this browser session yet.'
        }
      />
    </div>
  );
}
