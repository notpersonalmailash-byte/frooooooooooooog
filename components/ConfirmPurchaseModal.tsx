import React, { useEffect, useRef } from 'react';
import { Coins, X } from 'lucide-react';

interface ConfirmPurchaseModalProps {
  isOpen: boolean;
  itemName: string;
  itemKind: 'theme' | 'music station';
  cost: number;
  currentCoins: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmPurchaseModal: React.FC<ConfirmPurchaseModalProps> = ({
  isOpen,
  itemName,
  itemKind,
  cost,
  currentCoins,
  onCancel,
  onConfirm,
}) => {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => cancelBtnRef.current?.focus(), 0);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const remaining = Math.max(0, currentCoins - cost);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-purchase-title"
      onClick={(e) => {
        e.stopPropagation();
        onCancel();
      }}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-stone-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-stone-100">
          <h3 id="confirm-purchase-title" className="text-base font-bold text-stone-800">
            Confirm Unlock
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel purchase"
            className="p-1.5 -mr-1.5 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-frog-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-stone-600 leading-relaxed">
            Unlock {itemKind}{' '}
            <strong className="text-stone-800 font-bold">&ldquo;{itemName}&rdquo;</strong>{' '}
            for{' '}
            <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-amber-600">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              {cost.toLocaleString()} coins
            </span>
            ?
          </p>

          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs font-mono tabular-nums">
            <span className="text-stone-500 font-sans font-semibold">Balance after</span>
            <span className="text-stone-700 font-bold">
              {currentCoins.toLocaleString()} →{' '}
              <span className="text-amber-600">{remaining.toLocaleString()} coins</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              ref={cancelBtnRef}
              type="button"
              onClick={onCancel}
              className="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1"
            >
              <Coins className="w-4 h-4" />
              Unlock
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
