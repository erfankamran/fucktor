import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { PaymentModal } from '../components/invoice/PaymentModal';
import {
  CreditCard,
  Search,
  CheckCircle2,
  Calendar,
  Hash,
  ArrowDownLeft,
  FileText,
  Plus,
  Filter,
} from 'lucide-react';

export const PaymentsPage: React.FC = () => {
  const { payments, invoices, navigate } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);

  const filteredPayments = payments.filter((p) => {
    const inv = invoices.find((i) => i.id === p.invoiceId);
    return (
      (p.referenceNumber && p.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (inv && inv.number.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (inv && inv.customer?.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.amount.toString().includes(searchQuery)
    );
  });

  const getMethodLabel = (method: string) => {
    switch (method) {
      case 'card_to_card':
        return { label: 'کارت به کارت', color: 'bg-blue-50 text-blue-700' };
      case 'bank_transfer':
        return { label: 'حواله پایا / ساتنا', color: 'bg-purple-50 text-purple-700' };
      case 'pos':
        return { label: 'دستگاه کارتخوان', color: 'bg-amber-50 text-amber-700' };
      case 'online':
        return { label: 'درگاه آنلاین', color: 'bg-emerald-50 text-emerald-700' };
      case 'cash':
        return { label: 'نقدی', color: 'bg-slate-100 text-slate-700' };
      default:
        return { label: method, color: 'bg-slate-100 text-slate-700' };
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            دریافتی‌ها و تراکنش‌های بانکی
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            دفتر ثبت واریزی‌ها، شماره‌های پیگیری و تسویه‌حساب فاکتورها
          </p>
        </div>

        <button
          onClick={() => setIsPaymentModalOpen(true)}
          className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/25 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>ثبت دریافت وجه جدید</span>
        </button>
      </div>

      {/* Summary Stat Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ArrowDownLeft className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">مجموع واریزی‌های ثبت شده</span>
            <div className="text-2xl font-black text-slate-900 font-mono">
              {formatCurrency(totalCollected)}
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-4">
          <span className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
            تعداد تراکنش‌ها: <strong className="font-mono text-slate-900">{formatPersianNumber(payments.length)}</strong>
          </span>
          <span className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl border border-emerald-100 font-semibold">
            ۱۰۰٪ تطبیق با حساب
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو بر اساس شماره پیگیری، شماره فاکتور یا نام پرداخت‌کننده..."
            className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {filteredPayments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-bold text-xs">
                  <th className="py-3 px-4">کد رهگیری / مرجع</th>
                  <th className="py-3 px-4">فاکتور مربوطه</th>
                  <th className="py-3 px-4">مشتری</th>
                  <th className="py-3 px-3">تاریخ واریز</th>
                  <th className="py-3 px-3">روش پرداخت</th>
                  <th className="py-3 px-4 text-left">مبلغ واریزی</th>
                  <th className="py-3 px-3 text-center">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((pay) => {
                  const inv = invoices.find((i) => i.id === pay.invoiceId);
                  const methodInfo = getMethodLabel(pay.method);

                  return (
                    <tr key={pay.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                        {pay.referenceNumber || 'TRX-DEFAULT'}
                      </td>
                      <td className="py-3.5 px-4">
                        {inv ? (
                          <button
                            onClick={() => navigate('invoice-detail', { invoiceId: inv.id })}
                            className="font-mono font-bold text-blue-600 hover:underline"
                          >
                            {inv.number}
                          </button>
                        ) : (
                          <span className="text-slate-400 font-mono">---</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        {inv?.customer?.name || 'مشتری مستقیم'}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 font-medium">{pay.date}</td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-semibold ${methodInfo.color}`}
                        >
                          {methodInfo.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-left font-black text-slate-900 font-mono text-sm">
                        {formatCurrency(pay.amount)}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          تایید شده
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-3">
              <CreditCard className="w-8 h-8 stroke-[1.8]" />
            </div>
            <h3 className="text-base font-bold text-slate-800">هیچ پرداختی ثبت نشده است</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              هنگامی که مشتریان شما فاکتورها را تسویه کنند یا پرداخت دستی ثبت کنید، در این بخش فهرست می‌شوند.
            </p>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        invoice={invoices.find((i) => i.status !== 'paid') || invoices[0] || null}
      />
    </div>
  );
};
