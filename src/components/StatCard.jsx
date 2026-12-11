import React from 'react';

export default function StatCard({ label, value, sublabel, icon: Icon, valueColor = 'text-[#12243A]' }) {
  return (
    <div className="gov-card p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] xl:text-[11px] font-semibold uppercase tracking-wider text-[#667085] truncate">{label}</span>
        {Icon && <Icon className="w-4 h-4 text-[#315EAB] flex-shrink-0" />}
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <span className={`text-2xl font-bold tabular-nums tracking-tight ${valueColor}`}>{value}</span>
        {sublabel && <span className="text-[11px] font-medium text-[#667085] truncate">{sublabel}</span>}
      </div>
    </div>
  );
}
