import React from 'react';
import { X, Loader2 } from 'lucide-react';

export default function ConfirmationModal({
  open,
  title,
  description,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  loading = false,
  onConfirm,
  onCancel
}) {
  if (!open) return null;

  const confirmCls =
    confirmVariant === 'danger' ? 'btn-danger' : confirmVariant === 'navy' ? 'btn-navy' : 'btn-primary';

  return (
    <div className="fixed inset-0 z-50 bg-[#12243A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="gov-card max-w-md w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-3">
          <h3 className="text-sm font-bold text-[#12243A]">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-[#667085] hover:text-[#12243A] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {description && <p className="text-xs text-[#667085] leading-relaxed">{description}</p>}
        {children}
        <div className="flex items-center space-x-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2 btn-secondary rounded-lg text-xs cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 py-2 ${confirmCls} rounded-lg text-xs flex items-center justify-center space-x-1.5 cursor-pointer`}
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
