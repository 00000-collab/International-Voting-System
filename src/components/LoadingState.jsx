import React from 'react';

export default function LoadingState({ rows = 4, variant = 'cards' }) {
  if (variant === 'table') {
    return (
      <div className="gov-card p-5 space-y-3 animate-pulse">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-9 bg-slate-200/60 rounded-md w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="gov-card p-4 space-y-2.5">
          <div className="h-3 w-24 bg-slate-200/70 rounded" />
          <div className="h-7 w-16 bg-slate-200/70 rounded" />
        </div>
      ))}
    </div>
  );
}
