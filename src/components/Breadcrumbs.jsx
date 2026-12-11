import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" className="flex items-center space-x-1.5 text-[11px] font-medium text-[#667085]">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label}>
            {idx > 0 && <ChevronRight className="w-3 h-3 text-[#667085]/70 flex-shrink-0" />}
            {item.onClick && !isLast ? (
              <button
                type="button"
                onClick={item.onClick}
                className="hover:text-[#315EAB] transition cursor-pointer truncate"
              >
                {item.label}
              </button>
            ) : (
              <span className={isLast ? 'text-[#315EAB] font-semibold truncate' : 'truncate'}>{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
