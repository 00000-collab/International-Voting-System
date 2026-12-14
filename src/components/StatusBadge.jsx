import React from 'react';

const TONE_CLASSES = {
  success: 'badge-success bg-emerald-50 text-[#198754] border-emerald-200',
  error: 'badge-error bg-red-50 text-[#C74646] border-red-200',
  warning: 'badge-gold bg-amber-50 text-[#D69E36] border-amber-200',
  gold: 'badge-gold bg-amber-50 text-[#D69E36] border-amber-200',
  navy: 'badge-navy bg-[#14243A]/10 text-[#14243A] border-[#14243A]/20',
  royal: 'badge-navy bg-[#17847C]/10 text-[#17847C] border-[#17847C]/25',
  slate: 'badge-slate bg-slate-100 text-[#718096] border-[#E3E8EF]'
};

export default function StatusBadge({ label, tone = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${
        TONE_CLASSES[tone] || TONE_CLASSES.slate
      } ${className}`}
    >
      {label}
    </span>
  );
}
