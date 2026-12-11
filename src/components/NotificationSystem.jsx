import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function NotificationSystem({ statusMsg, darkTheme, onDismiss }) {
  if (!statusMsg?.text) return null;

  const toneClass =
    statusMsg.type === 'error'
      ? darkTheme
        ? 'bg-red-950/70 border-red-500/40 text-red-200'
        : 'bg-red-50 border-red-200 text-[#C74B50]'
      : statusMsg.type === 'success'
      ? darkTheme
        ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
        : 'bg-emerald-50 border-emerald-200 text-[#18865B]'
      : statusMsg.type === 'warning'
      ? darkTheme
        ? 'bg-amber-950/70 border-amber-500/40 text-amber-200'
        : 'bg-amber-50 border-amber-200 text-[#C58A27]'
      : darkTheme
      ? 'bg-[#12243A] border-slate-600/40 text-slate-200'
      : 'bg-white border-[#E3E8EF] text-[#12243A]';

  return (
    <div className={`px-4 py-2.5 rounded-lg border flex items-center justify-between text-xs font-semibold shadow-sm ${toneClass}`}>
      <div className="flex items-center space-x-2 min-w-0">
        {statusMsg.type === 'error' ? (
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
        )}
        <span className="truncate sm:whitespace-normal">{statusMsg.text}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-3 opacity-60 hover:opacity-100 cursor-pointer flex-shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
