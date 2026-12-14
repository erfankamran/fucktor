import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Quotation } from '../types';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { StatusBadge } from '../components/common/StatusBadge';
import { Modal } from '../components/common/Modal';
import {
  FileCheck2,
  Plus,
  Search,
  ArrowUpRight,
  CheckCircle,
  Clock,
  Edit2,
  Copy,
  Trash2,
  Eye,
  AlertCircle,
  Printer,
  Sparkles,
} from 'lucide-react';

export const QuotationsPage: React.FC = () => {
  const {
    quotations,
    customers,
    products,
    convertQuotationToInvoice,
    addQuotation,
    updateQuotation,
    deleteQuotation,
    duplicateQuotation,
    startCreateDocument,
    startEditQuotation,
    navigate,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [convertConfirmId, setConvertConfirmId] = useState<string | null>(null);

  const statusTabs = [
    { id: 'all', label: 'همه' },
    { id: 'draft', label: 'پیش‌نویس' },
    { id: 'sent', label: 'ارسال شده' },
    { id: 'accepted', label: 'پذیرفته شده' },
    { id: 'converted', label: 'تبدیل شده به فاکتور' },
    { id: 'expired', label: 'منقضی شده' },
  ];

  const filteredQuotations = quotations.filter((q) => {
    const matchesSearch =
      q.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.notes && q.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' ||
      q.status === statusFilter ||
      (statusFilter === 'accepted' && (q.status === 'accepted' || q.status === 'converted'));

    return matchesSearch && matchesStatus;
  });

  const handleConvert = (quoId: string) => {
    const createdInvoice = convertQuotationToInvoice(quoId);
    setConvertConfirmId(null);
    navigate('invoice-detail', { invoiceId: createdInvoice.id });
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-blue-600" />
            <span>پیش‌فاکتورها و استعلام قیمت</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            ثبت برآورد قیمت، ارسال به مشتری و تبدیل خودکار به فاکتور فروش نهایی
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => startCreateDocument('quotation')}
            className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>صدور پیش‌فاکتور جدید</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-semibold no-scrollbar">
          {statusTabs.map((tab) => {
            const count =
              tab.id === 'all'
                ? quotations.length
                : quotations.filter((q) =>
                    tab.id === 'accepted'
                      ? q.status === 'accepted' || q.status === 'converted'
                      : q.status === tab.id
                  ).length;

            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md font-mono ${
                    statusFilter === tab.id
                      ? 'bg-white/20 text-white font-bold'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {formatPersianNumber(count)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو با شماره پیش‌فاکتور، نام خریدار یا توضیحات..."
            className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
        </div>
      </div>

      {/* Table / List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {filteredQuotations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-400 font-bold border-b border-slate-200/80">
                  <th className="py-3 px-4">شماره</th>
                  <th className="py-3 px-4">خریدار / متقاضی</th>
                  <th className="py-3 px-3">تاریخ صدور</th>
                  <th className="py-3 px-3">مهلت اعتبار</th>
                  <th className="py-3 px-4 text-left">مبلغ کل (ریال)</th>
                  <th className="py-3 px-3 text-center">وضعیت</th>
                  <th className="py-3 px-4 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQuotations.map((quo) => (
                  <tr key={quo.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {quo.number}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-800 block">
                        {quo.customer?.name}
                      </span>
                      {quo.customer?.companyName && (
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {quo.customer.companyName}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 font-medium">{quo.issueDate}</td>
                    <td className="py-3.5 px-3 text-slate-600 font-medium">{quo.validUntil}</td>
                    <td className="py-3.5 px-4 text-left font-black text-slate-900 font-mono">
                      {formatCurrency(quo.grandTotal)}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <StatusBadge status={quo.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {quo.status !== 'converted' ? (
                          <button
                            onClick={() => setConvertConfirmId(quo.id)}
                            className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/80 px-2.5 py-1.5 rounded-lg border border-blue-200/60 transition-all active:scale-95"
                            title="تبدیل به فاکتور فروش رسمی"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            <span>تبدیل به فاکتور</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-emerald-600 font-bold flex items-center justify-center gap-1 px-2 py-1 bg-emerald-50 rounded-lg">
                            <CheckCircle className="w-3.5 h-3.5" />
                            فاکتور شده
                          </span>
                        )}

                        <button
                          onClick={() => startEditQuotation(quo.id)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                          title="ویرایش پیش‌فاکتور"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => duplicateQuotation(quo.id)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                          title="کپی / تکثیر پیش‌فاکتور"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setDeleteConfirmId(quo.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="حذف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center mb-3">
              <FileCheck2 className="w-8 h-8 stroke-[1.8]" />
            </div>
            <h3 className="text-base font-bold text-slate-800">پیش‌فاکتوری یافت نشد</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              با ایجاد پیش‌فاکتور، به مشتریان خود برآورد قیمت معتبر ارائه دهید.
            </p>
            <button
              onClick={() => startCreateDocument('quotation')}
              className="mt-4 inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md"
            >
              <Plus className="w-4 h-4" />
              صدور پیش‌فاکتور جدید
            </button>
          </div>
        )}
      </div>

      {/* Convert to Invoice Confirmation Modal */}
      <Modal
        isOpen={!!convertConfirmId}
        onClose={() => setConvertConfirmId(null)}
        title="تبدیل پیش‌فاکتور به فاکتور فروش"
        subtitle="تایید تبدیل پیش‌فاکتور و صدور فاکتور نهایی"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            با تایید این مرحله، یک فاکتور فروش رسمی جدید بر اساس اقلام و قیمت‌های این پیش‌فاکتور ایجاد شده و وضعیت پیش‌فاکتور به حالت «تبدیل شده» تغییر می‌یابد. سوابق پیش‌فاکتور اصلی نیز در سیستم محفوظ می‌ماند.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setConvertConfirmId(null)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={() => {
                if (convertConfirmId) handleConvert(convertConfirmId);
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md"
            >
              تایید و صدور فاکتور
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="حذف پیش‌فاکتور"
        subtitle="تایید حذف پیش‌فاکتور از سیستم"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            آیا از حذف این پیش‌فاکتور اطمینان دارید؟ این عملیات قابل بازگشت نخواهد بود.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteConfirmId(null)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteConfirmId) {
                  deleteQuotation(deleteConfirmId);
                  setDeleteConfirmId(null);
                }
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl"
            >
              حذف قطعی
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
