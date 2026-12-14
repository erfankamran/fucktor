import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Invoice, InvoiceStatus } from '../types';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { StatusBadge } from '../components/common/StatusBadge';
import { PaymentModal } from '../components/invoice/PaymentModal';
import { Modal } from '../components/common/Modal';
import {
  Search,
  Plus,
  Filter,
  MoreVertical,
  Eye,
  Edit2,
  Copy,
  Trash2,
  Send,
  CreditCard,
  Printer,
  FileText,
  Share2,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export const InvoicesPage: React.FC = () => {
  const {
    invoices,
    navigate,
    startCreateDocument,
    startEditInvoice,
    duplicateInvoice,
    deleteInvoice,
    cancelInvoice,
    sendInvoice,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<Invoice | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Filter tabs
  const tabs = [
    { id: 'all', label: 'همه' },
    { id: 'draft', label: 'پیش‌نویس' },
    { id: 'sent', label: 'ارسال شده' },
    { id: 'viewed', label: 'مشاهده شده' },
    { id: 'paid', label: 'پرداخت شده' },
    { id: 'overdue', label: 'سررسید گذشته' },
    { id: 'cancelled', label: 'لغو شده' },
  ];

  const filteredInvoices = invoices.filter((inv) => {
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    const matchesSearch =
      inv.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customer?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.grandTotal.toString().includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            فاکتورهای فروش
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            مدیریت، پیگیری وضعیت و تسویه فاکتورهای رسمی و عادی
          </p>
        </div>

        <button
          onClick={() => startCreateDocument('invoice')}
          className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>ایجاد فاکتور جدید</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-semibold no-scrollbar">
          {tabs.map((tab) => {
            const count =
              tab.id === 'all'
                ? invoices.length
                : invoices.filter((i) => i.status === tab.id).length;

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
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    statusFilter === tab.id ? 'bg-blue-500 text-white' : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {count}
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
            placeholder="جستجو بر اساس شماره فاکتور (INV-...)، نام مشتری یا مبلغ..."
            className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
        </div>
      </div>

      {/* Main Table (Desktop) & Cards (Mobile) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {filteredInvoices.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-bold text-xs">
                    <th className="py-3 px-4">شماره فاکتور</th>
                    <th className="py-3 px-4">خریدار / مشتری</th>
                    <th className="py-3 px-3">تاریخ صدور</th>
                    <th className="py-3 px-3">سررسید</th>
                    <th className="py-3 px-4 text-left">مبلغ کل</th>
                    <th className="py-3 px-3 text-center">وضعیت</th>
                    <th className="py-3 px-4 text-center w-16">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                      onClick={() => navigate('invoice-detail', { invoiceId: inv.id })}
                    >
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-blue-600 group-hover:underline">
                          {inv.number}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800 block">
                          {inv.customer?.name}
                        </span>
                        {inv.customer?.phone && (
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {inv.customer.phone}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 font-medium">{inv.issueDate}</td>
                      <td className="py-3.5 px-3 text-slate-600 font-medium">
                        <span className={inv.status === 'overdue' ? 'text-rose-600 font-bold' : ''}>
                          {inv.dueDate}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-left font-black text-slate-900 font-mono">
                        {formatCurrency(inv.grandTotal, inv.currency)}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <StatusBadge status={inv.status} size="sm" />
                      </td>
                      <td
                        className="py-3.5 px-4 text-center relative"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() =>
                            setActiveMenuId(activeMenuId === inv.id ? null : inv.id)
                          }
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                          title="گزینه‌ها"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Dropdown Menu */}
                        <AnimatePresence>
                          {activeMenuId === inv.id && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setActiveMenuId(null)}
                              />
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="absolute left-4 top-10 w-44 bg-white rounded-xl shadow-xl border border-slate-200 z-20 py-1 text-right text-xs overflow-hidden"
                              >
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    navigate('invoice-detail', { invoiceId: inv.id });
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 text-slate-700"
                                >
                                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                                  مشاهده جزئیات
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    startEditInvoice(inv.id);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 text-slate-700"
                                >
                                  <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                  ویرایش فاکتور
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    navigate('public-invoice', { invoiceId: inv.id });
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 text-slate-700"
                                >
                                  <Share2 className="w-3.5 h-3.5 text-slate-400" />
                                  لینک عمومی پرداخت
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    setSelectedInvoiceForPayment(inv);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 text-emerald-700 font-semibold"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                  ثبت دریافت وجه
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    sendInvoice(inv.id);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 text-blue-600 font-semibold"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  ارسال به مشتری
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    duplicateInvoice(inv.id);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 text-slate-700"
                                >
                                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                                  کپی / تکثیر فاکتور
                                </button>
                                {inv.status !== 'cancelled' && (
                                  <button
                                    onClick={() => {
                                      setActiveMenuId(null);
                                      cancelInvoice(inv.id);
                                    }}
                                    className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-amber-50 text-amber-700 font-medium"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    لغو فاکتور
                                  </button>
                                )}
                                <div className="border-t border-slate-100 my-1" />
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    setDeleteConfirmId(inv.id);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-rose-50 text-rose-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  حذف فاکتور
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View (Optimized for touches & small screens) */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredInvoices.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => navigate('invoice-detail', { invoiceId: inv.id })}
                  className="p-4 hover:bg-slate-50/60 active:bg-slate-100 transition-colors cursor-pointer space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-slate-100 text-blue-700 px-2 py-0.5 rounded-md">
                        {inv.number}
                      </span>
                      <span className="font-bold text-sm text-slate-900 truncate">
                        {inv.customer?.name}
                      </span>
                    </div>
                    <StatusBadge status={inv.status} size="sm" />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      صدور: {inv.issueDate} • سررسید: {inv.dueDate}
                    </span>
                    <span className="font-black font-mono text-sm text-slate-900">
                      {formatCurrency(inv.grandTotal, inv.currency)}
                    </span>
                  </div>

                  {/* Mobile Quick Action Buttons */}
                  <div
                    className="flex items-center gap-2 pt-1 border-t border-slate-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => setSelectedInvoiceForPayment(inv)}
                      className="flex-1 py-1.5 px-2 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                    >
                      <CreditCard className="w-3 h-3" />
                      ثبت واریز
                    </button>
                    <button
                      onClick={() => navigate('public-invoice', { invoiceId: inv.id })}
                      className="flex-1 py-1.5 px-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                    >
                      <Share2 className="w-3 h-3" />
                      لینک پرداخت
                    </button>
                    <button
                      onClick={() => duplicateInvoice(inv.id)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                      title="کپی فاکتور"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center mb-3">
              <FileText className="w-8 h-8 stroke-[1.8]" />
            </div>
            <h3 className="text-base font-bold text-slate-800">هیچ فاکتوری یافت نشد</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
              با انتخاب فیلتر دیگر یا فشردن دکمه زیر، نخستین فاکتور فروش خود را صادر نمایید.
            </p>
            <button
              onClick={() => startCreateDocument('invoice')}
              className="mt-4 inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20"
            >
              <Plus className="w-4 h-4" />
              ایجاد فاکتور جدید
            </button>
          </div>
        )}
      </div>

      {/* Payment Recording Modal */}
      <PaymentModal
        isOpen={!!selectedInvoiceForPayment}
        onClose={() => setSelectedInvoiceForPayment(null)}
        invoice={selectedInvoiceForPayment}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="حذف فاکتور"
        subtitle="تایید حذف فاکتور از سیستم"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            آیا از حذف این فاکتور اطمینان دارید؟ در صورتی که فاکتور نهایی صادر شده است، توصیه می‌شود از گزینه «لغو فاکتور» استفاده نمایید.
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
                  deleteInvoice(deleteConfirmId);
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
