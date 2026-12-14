import React from 'react';
import { Trash2 } from 'lucide-react';
import { BottomSheet } from '../mobile/BottomSheet';

interface ConfirmDeleteSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
}

export const ConfirmDeleteSheet: React.FC<ConfirmDeleteSheetProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'بله، حذف شود',
}) => {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4 pb-2" dir="rtl">
        <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-rose-50 border border-rose-100">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <p className="text-xs text-slate-700 leading-relaxed pt-1">{description}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs transition-all"
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-bold text-xs transition-all"
          >
            انصراف
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};
