import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ErrorState({ title = 'Unable to complete this action', description, action = null }) {
  return (
    <div className="gov-card p-8 text-center space-y-2.5 border-l-4 border-l-[#C74646]">
      <AlertTriangle className="w-8 h-8 text-[#C74646] mx-auto" />
      <div className="text-sm font-bold text-[#14243A]">{title}</div>
      {description && <p className="text-xs text-[#718096] max-w-md mx-auto">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
