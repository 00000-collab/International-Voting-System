import React from 'react';
import Breadcrumbs from './Breadcrumbs.jsx';

export default function PageHeader({ title, description, breadcrumbs = [], actions = null }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E3E8EF]">
      <div className="space-y-1 min-w-0">
        {breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#12243A] truncate">{title}</h1>
        {description && <p className="text-xs text-[#667085] leading-snug">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
}
