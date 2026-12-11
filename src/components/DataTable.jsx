import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function DataTable({
  columns = [],
  data = [],
  pageSize = 6,
  emptyText = 'No records found.',
  rowKey = (row, idx) => row.id ?? idx
}) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, safePage, pageSize]);

  return (
    <div className="gov-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E3E8EF] bg-[#F4F6FA] text-[11px] font-bold uppercase tracking-wider text-[#667085]">
              {columns.map((col) => (
                <th key={col.key} className={`py-2.5 px-4 whitespace-nowrap ${col.headerClassName || ''}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E8EF] text-xs">
            {pagedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-10 px-4 text-center text-[#667085]">
                  {emptyText}
                </td>
              </tr>
            ) : (
              pagedRows.map((row, idx) => (
                <tr key={rowKey(row, idx)} className="hover:bg-[#F4F6FA]/60 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className={`py-3 px-4 align-middle ${col.cellClassName || ''}`}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.length > pageSize && (
        <div className="px-4 py-2.5 border-t border-[#E3E8EF] flex items-center justify-between text-xs text-[#667085]">
          <span>
            Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, data.length)} of {data.length}
          </span>
          <div className="flex items-center space-x-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-md border border-[#E3E8EF] disabled:opacity-40 hover:bg-[#F4F6FA] cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-semibold text-[#182536]">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-md border border-[#E3E8EF] disabled:opacity-40 hover:bg-[#F4F6FA] cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
