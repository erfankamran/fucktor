import React, { useState } from 'react';
import { Invoice } from '../../types';
import { useApp } from '../../context/AppContext';
import { InvoicePreview } from './InvoicePreview';
import { Printer, Download, CreditCard, ArrowRight, Share2, Check, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PublicInvoiceViewProps {
  invoice: Invoice;
  onBack: () => void;
}

export const PublicInvoiceView: React.FC<PublicInvoiceViewProps> = ({
  invoice,
  onBack,
}) => {
  const { recordPayment, showToast, markInvoiceAsViewed } = useApp();
  const [isPaying, setIsPaying] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);

  React.useEffect(() => {
    markInvoiceAsViewed(invoice.id);
  }, [invoice.id]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setHasCopied(true);
    showToast('لینک فاکتور کپی شد', 'لینک عمومی جهت ارسال برای مشتری آماده است.');
    setTimeout(() => setHasCopied(false), 2500);
  };

  const handleOnlinePay = () => {
    setIsPaying(true);
    setTimeout(() => {
      recordPayment({
        invoiceId: invoice.id,
        amount: invoice.grandTotal - (invoice.paidAmount || 0),
        method: 'online',
        referenceNumber: `SHETAB-${Math.floor(10000000 + Math.random() * 90000000)}`,
        notes: 'پرداخت آنلاین از طریق درگاه پرداخت شاپرک',
        date: '۱۴۰۴/۰۱/۲۵',
      });
      setIsPaying(false);
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
        });
      } catch {}
      showToast('پرداخت آنلاین با موفقیت انجام شد!', 'رسید پرداخت صادر گردید.');
    }, 1200);
  };

  const isFullyPaid = invoice.status === 'paid' || (invoice.paidAmount || 0) >= invoice.grandTotal;

  return (
    <div className="min-h-screen bg-slate-100 py-6 sm:py-10 px-4">
      {/* Top Banner with Actions */}
      <div className="max-w-3xl mx-auto mb-6 no-print">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors self-start sm:self-center"
          >
            <ArrowRight className="w-4 h-4" />
            بازگشت به پنل مدیریت
          </button>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              {hasCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{hasCopied ? 'لینک کپی شد' : 'اشتراک‌گذاری لینک'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>چاپ / دانلود PDF</span>
            </button>

            {!isFullyPaid ? (
              <button
                onClick={handleOnlinePay}
                disabled={isPaying}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl shadow-md shadow-emerald-600/25 transition-all"
              >
                {isPaying ? (
                  <span>در حال اتصال به درگاه شاپرک...</span>
                ) : (
                  <>
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>پرداخت آنلاین فوری</span>
                  </>
                )}
              </button>
            ) : (
              <span className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                این فاکتور تسویه شده است
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Invoice Document Preview */}
      <div className="max-w-3xl mx-auto">
        <InvoicePreview invoice={invoice} />
      </div>
    </div>
  );
};
