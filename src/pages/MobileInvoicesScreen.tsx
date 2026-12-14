import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { ConfirmDeleteSheet } from '../components/common/ConfirmDeleteSheet';
import {
  Search,
  Plus,
  FileText,
  Calendar,
  Edit2,
  Trash2,
  ArrowRightLeft,
} from 'lucide-react';

interface MobileInvoicesScreenProps {
  initialTab?: 'all' | 'invoices' | 'quotations';
}

export const MobileInvoicesScreen: React.FC<MobileInvoicesScreenProps> = ({
  initialTab = 'all',
}) => {
  const {
    invoices,
    quotations,
    navigate,
    startCreateDocument,
    startEditInvoice,
    deleteInvoice,
    deleteQuotation,
    convertQuotationToInvoice,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'invoices' | 'quotations'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    number: string;
    isQuotation: boolean;
  } | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Combined documents list
  const combinedList = useMemo(() => {
    let list = [
      ...invoices.map((inv) => ({
        ...inv,
        docType:
          inv.documentType ||
          (inv.number.startsWith('QOT') || inv.number.startsWith('PRE') ? 'quotation' : 'invoice'),
      })),
      ...quotations.map((q) => ({
        ...q,
        docType: 'quotation' as const,
      })),
    ];

    if (activeTab === 'invoices') {
      list = list.filter((d) => d.docType === 'invoice');
    } else if (activeTab === 'quotations') {
      list = list.filter((d) => d.docType === 'quotation');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (d) =>
          d.number.toLowerCase().includes(q) ||
          (d.customer?.name && d.customer.name.toLowerCase().includes(q)) ||
          (d.customer?.companyName && d.customer.companyName.toLowerCase().includes(q))
      );
    }

    return list;
  }, [invoices, quotations, activeTab, searchQuery]);

  const getStatusText = (status: string, isQuotation: boolean) => {
    if (isQuotation) {
      switch (status) {
        case 'accepted':
          return { label: 'تبدیل / تایید شده', color: 'text-emerald-700' };
        case 'rejected':
          return { label: 'رد شده', color: 'text-rose-600' };
        case 'sent':
          return { label: 'ارسال شده', color: 'text-blue-700' };
        default:
          return { label: 'پیش‌نویس', color: 'text-slate-600' };
      }
    }

    switch (status) {
      case 'paid':
        return { label: 'پرداخت شده', color: 'text-emerald-700' };
      case 'partial':
        return { label: 'پرداخت ناقص', color: 'text-amber-700' };
      case 'sent':
        return { label: 'ارسال شده', color: 'text-blue-700' };
      case 'overdue':
        return { label: 'سررسید گذشته', color: 'text-rose-600' };
      case 'cancelled':
        return { label: 'لغو شده', color: 'text-slate-500' };
      default:
        return { label: 'پیش‌نویس', color: 'text-slate-600' };
    }
  };

  return (
    <div className="flex-1 p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-black text-slate-900">فاکتورها و پیش‌فروش</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {formatPersianNumber(combinedList.length)} سند ثبت شده
          </p>
        </div>

        <button
          onClick={() => startCreateDocument(activeTab === 'quotations' ? 'quotation' : 'invoice')}
          className="flex items-center gap-1 py-2 px-3.5 rounded-xl bg-[#7261DF] text-white font-bold text-xs hover:bg-[#6250D0] active:scale-95 shadow-sm transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{activeTab === 'quotations' ? 'پیش‌فروش جدید' : 'فاکتور جدید'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center bg-[#EFEBF9] p-1 rounded-2xl">
        {[
          { id: 'all' as const, label: 'همه اسناد' },
          { id: 'invoices' as const, label: 'فاکتور فروش' },
          { id: 'quotations' as const, label: 'فاکتور پیش‌فروش' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-[#5342B8] shadow-2xs'
                : 'text-[#6A608E] hover:text-[#241D42]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="جستجوی شماره فاکتور یا نام مشتری..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-3 pr-9 py-2.5 rounded-2xl bg-white border border-[#E6E0F5] text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
      </div>

      {/* List of Documents */}
      {combinedList.length > 0 ? (
        <div className="space-y-2.5">
          {combinedList.map((doc) => {
            const isQot = doc.docType === 'quotation';
            const statusInfo = getStatusText(doc.status, isQot);

            return (
              <div
                key={doc.id}
                onClick={() => navigate('invoice-detail', { invoiceId: doc.id })}
                className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="font-mono font-black text-slate-900">{doc.number}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-[11px] font-bold text-slate-600">
                        {isQot ? 'پیش‌فروش' : 'فروش'}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className={`text-[11px] font-bold ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 truncate block mt-1">
                      {doc.customer?.name || 'مشتری مستقیم'}
                    </span>
                  </div>

                  <span className="font-mono text-xs font-black text-slate-900 shrink-0">
                    {formatCurrency(doc.grandTotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono">
                    <Calendar className="w-3 h-3" />
                    <span>{doc.issueDate}</span>
                  </div>

                  {/* CRUD Action Icons */}
                  <div className="flex items-center gap-1.5">
                    {isQot && doc.status !== 'accepted' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          convertQuotationToInvoice(doc.id);
                        }}
                        className="px-2 py-1 rounded-lg bg-[#E4F7F0] hover:bg-[#D1F2E6] text-[#1E8268] text-[10px] font-bold flex items-center gap-1 transition-colors"
                        title="تبدیل به فاکتور فروش"
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>تبدیل به فروش</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditInvoice(doc.id);
                      }}
                      className="w-7 h-7 rounded-lg bg-[#F4F0FC] hover:bg-[#ECE6FE] text-[#5B49C6] flex items-center justify-center transition-colors"
                      title="ویرایش سند"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget({
                          id: doc.id,
                          number: doc.number,
                          isQuotation: isQot,
                        });
                      }}
                      className="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors"
                      title="حذف سند"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">سندی یافت نشد</h3>
            <p className="text-xs text-slate-400 mt-1">
              موردی مطابق با فیلترها و جستجوی شما وجود ندارد
            </p>
          </div>
          <button
            onClick={() => startCreateDocument(activeTab === 'quotations' ? 'quotation' : 'invoice')}
            className="py-2.5 px-4 rounded-xl bg-[#7261DF] text-white font-bold text-xs hover:bg-[#6250D0] active:scale-95 transition-all inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{activeTab === 'quotations' ? 'ایجاد پیش‌فروش جدید' : 'ایجاد فاکتور جدید'}</span>
          </button>
        </div>
      )}

      <ConfirmDeleteSheet
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteTarget.isQuotation) {
            deleteQuotation(deleteTarget.id);
          } else {
            deleteInvoice(deleteTarget.id);
          }
        }}
        title={deleteTarget?.isQuotation ? 'حذف فاکتور پیش‌فروش' : 'حذف فاکتور فروش'}
        description={`آیا از حذف سند شماره «${deleteTarget?.number || ''}» اطمینان دارید؟`}
      />
    </div>
  );
};
