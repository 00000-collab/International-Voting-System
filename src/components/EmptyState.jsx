import React from 'react';

export default function EmptyState({ icon: Icon, title, description, action = null }) {
  return (
    <div className="gov-card p-10 text-center space-y-2.5">
      {Icon && <Icon className="w-8 h-8 text-[#667085] mx-auto" />}
      <div className="text-sm font-bold text-[#12243A]">{title}</div>
      {description && <p className="text-xs text-[#667085] max-w-md mx-auto">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
