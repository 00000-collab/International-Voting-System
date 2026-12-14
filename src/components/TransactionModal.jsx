import React from 'react';
import { Loader2, CheckCircle2, XCircle, ExternalLink, X } from 'lucide-react';

export default function TransactionModal({
  open,
  status = 'pending',
  title,
  description,
  txHash,
  onClose
}) {
  if (!open) return null;

  const isPending = status === 'pending';
  const isSuccess = status === 'success';
  const isError = status === 'error';

  return (
    <div className="fixed inset-0 z-50 bg-[#14243A]/60 flex items-center justify-center p-4">
      <div className="gov-card max-w-md w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#14243A]">{title}</h3>
          {!isPending && (
            <button type="button" onClick={onClose} className="text-[#718096] hover:text-[#14243A]" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col items-center text-center space-y-2 py-2">
          {isPending && <Loader2 className="w-10 h-10 text-[#17847C] animate-spin" />}
          {isSuccess && <CheckCircle2 className="w-10 h-10 text-[#198754]" />}
          {isError && <XCircle className="w-10 h-10 text-[#C74646]" />}
          <p className="text-xs text-[#718096] leading-relaxed">{description}</p>
        </div>

        {txHash && (
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center space-x-1.5 text-xs font-semibold text-[#17847C] hover:underline"
          >
            <span className="font-mono">{txHash.slice(0, 18)}...</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        {!isPending && (
          <button type="button" onClick={onClose} className="w-full btn-primary py-2 rounded-lg text-xs cursor-pointer">
            Close
          </button>
        )}
      </div>
    </div>
  );
}
