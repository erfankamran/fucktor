import React, { useState, useEffect } from 'react';
import { Invoice, PaymentMethod } from '../../types';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { CreditCard, Check, ShieldCheck, DollarSign, Calendar, Hash, FileText } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  invoice,
}) => {
  const { recordPayment } = useApp();

  const [amount, setAmount] = useState<number>(0);
  const [method, setMethod] = useState<PaymentMethod>('card_to_card');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('۱۴۰۴/۰۱/۲۵');

  useEffect(() => {
    if (invoice) {
      const remaining = Math.max(0, invoice.grandTotal - (invoice.paidAmount || 0));
      setAmount(remaining);
      setReferenceNumber(`TRX-${Math.floor(10000000 + Math.random() * 90000000)}`);
      setNotes('تسویه مبلغ فاکتور');
    }
  }, [invoice, isOpen]);

  if (!invoice) return null;

  const remainingBalance = Math.max(0, invoice.grandTotal - (invoice.paidAmount || 0));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    recordPayment({
      invoiceId: invoice.id,
      amount,
      method,
      referenceNumber,
      notes,
      date,
    });

    // Fire celebratory confetti!
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }

    onClose();
  };

  const paymentMethods: { id: PaymentMethod; label: string; desc: string }[] = [
    { id: 'card_to_card', label: 'کارت به کارت', desc: 'انتقال شتابی بین بانکی' },
    { id: 'bank_transfer', label: 'حواله پایا / ساتنا', desc: 'انتقال مستقیم به شبا' },
    { id: 'pos', label: 'کارتخوان فروشگاهی', desc: 'تسویه با دستگاه پوز' },
    { id: 'online', label: 'درگاه آنلاین', desc: 'پرداخت اینترنتی بانکی' },
    { id: 'cash', label: 'وجه نقد', desc: 'دریافت مستقیم نقدی' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="ثبت پرداخت و تسویه فاکتور"
      subtitle={`شماره فاکتور: ${invoice.number} • خریدار: ${invoice.customer?.name || 'مشتری'}`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Balance Overview */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 block">مانده بدهی فاکتور:</span>
            <span className="text-lg font-bold text-slate-900 font-mono">
              {remainingBalance.toLocaleString('fa-IR')} ریال
            </span>
          </div>
          <div className="text-left">
            <span className="text-xs text-slate-500 block">مبلغ کل فاکتور:</span>
            <span className="text-sm font-semibold text-slate-700 font-mono">
              {invoice.grandTotal.toLocaleString('fa-IR')} ریال
            </span>
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            مبلغ پرداختی (ریال) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              type="number"
              required
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full pl-16 pr-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 font-bold font-mono text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
            <span className="absolute left-3.5 top-3 text-xs font-bold text-slate-400">ریال</span>
          </div>
          {amount === remainingBalance && (
            <span className="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> فاکتور به طور کامل تسویه خواهد شد
            </span>
          )}
        </div>

        {/* Method selector */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            روش پرداخت
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {paymentMethods.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id)}
                className={`p-2.5 rounded-xl border text-right transition-all ${
                  method === m.id
                    ? 'border-blue-500 bg-blue-50/70 text-blue-900 font-bold ring-1 ring-blue-500'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="text-xs font-bold">{m.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{m.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Reference number and Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              شماره پیگیری / کد رهگیری
            </label>
            <div className="relative">
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="مثلاً TRX-123456"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs font-mono focus:border-blue-500 outline-none"
              />
              <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              تاریخ واریز
            </label>
            <div className="relative">
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="۱۴۰۴/۰۱/۲۵"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs font-medium focus:border-blue-500 outline-none"
              />
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            یادداشت پرداخت (اختیاری)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثلاً واریز از حساب بانک ملت آقای رضایی"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs focus:border-blue-500 outline-none"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            انصراف
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            ثبت نهایی پرداخت
          </button>
        </div>
      </form>
    </Modal>
  );
};
