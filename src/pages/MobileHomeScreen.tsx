import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import {
  FilePlus,
  FileCheck2,
  FileText,
  Users,
  Package,
  Wrench,
  Landmark,
  Settings,
  Search,
  ChevronLeft,
  LayoutTemplate,
  ArrowUpLeft,
  CreditCard,
} from 'lucide-react';

export const MobileHomeScreen: React.FC = () => {
  const {
    user,
    business,
    invoices,
    quotations,
    customers,
    products,
    paymentAccounts,
    startCreateDocument,
    navigate,
  } = useApp();

  const [activityFilter, setActivityFilter] = useState<'all' | 'invoice' | 'quotation'>('all');

  // Financial KPIs computed directly from real state
  const stats = useMemo(() => {
    const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
    const totalPaid = invoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
    const totalRemaining = Math.max(0, totalInvoiced - totalPaid);
    const collectionRate = totalInvoiced > 0 ? Math.min(100, Math.round((totalPaid / totalInvoiced) * 100)) : 0;
    const quotationsTotal = quotations.reduce((sum, q) => sum + (q.grandTotal || 0), 0);
    return {
      totalInvoiced,
      totalPaid,
      totalRemaining,
      collectionRate,
      quotationsTotal,
    };
  }, [invoices, quotations]);

  const defaultAccount = useMemo(
    () =>
      paymentAccounts.find((a) => a.isDefault && a.isActive) ||
      paymentAccounts.find((a) => a.isActive) ||
      paymentAccounts[0],
    [paymentAccounts]
  );

  // Unified Recent Documents Feed
  const recentDocuments = useMemo(() => {
    const normalizedInvoices = invoices.map((inv) => {
      const isProforma =
        inv.documentType === 'quotation' ||
        String(inv.number || '').startsWith('QOT') ||
        String(inv.number || '').startsWith('PRE');
      return {
        ...inv,
        kind: (isProforma ? 'quotation' : 'invoice') as 'invoice' | 'quotation',
      };
    });

    const normalizedQuotations = quotations.map((q) => ({
      ...q,
      kind: 'quotation' as const,
    }));

    let merged = [...normalizedInvoices, ...normalizedQuotations];
    if (activityFilter !== 'all') {
      merged = merged.filter((d) => d.kind === activityFilter);
    }

    return merged.slice(0, 6);
  }, [invoices, quotations, activityFilter]);

  const getStatusText = (status: string, kind: 'invoice' | 'quotation') => {
    if (kind === 'quotation') {
      switch (status) {
        case 'accepted':
          return { label: 'تایید شده', cls: 'text-[#1E8268]' };
        case 'converted':
          return { label: 'تبدیل به فاکتور', cls: 'text-[#2D6FA3]' };
        case 'rejected':
          return { label: 'رد شده', cls: 'text-[#C24A6B]' };
        default:
          return { label: 'در انتظار تایید', cls: 'text-[#A26815]' };
      }
    }
    switch (status) {
      case 'paid':
        return { label: 'تسویه کامل', cls: 'text-[#1E8268]' };
      case 'partial':
        return { label: 'پرداخت جزئی', cls: 'text-[#A26815]' };
      case 'sent':
        return { label: 'ارسال شده', cls: 'text-[#2D6FA3]' };
      case 'overdue':
        return { label: 'سررسید گذشته', cls: 'text-[#C24A6B]' };
      default:
        return { label: 'پیش‌نویس', cls: 'text-[#6A608E]' };
    }
  };

  const quickServices = [
    {
      id: 'sale',
      label: 'فاکتور فروش',
      icon: FilePlus,
      iconBg: 'bg-[#ECE6FE] text-[#5B49C6]',
      onClick: () => startCreateDocument('invoice'),
    },
    {
      id: 'presale',
      label: 'پیش‌فروش',
      icon: FileCheck2,
      iconBg: 'bg-[#FCE7F3] text-[#B8477D]',
      onClick: () => startCreateDocument('quotation'),
    },
    {
      id: 'docs',
      label: 'همه اسناد',
      icon: FileText,
      iconBg: 'bg-[#E0F2FE] text-[#1D70A2]',
      onClick: () => navigate('invoices'),
    },
    {
      id: 'users',
      label: 'کاربران',
      icon: Users,
      iconBg: 'bg-[#E4F7F0] text-[#1E8268]',
      onClick: () => navigate('customers'),
    },
    {
      id: 'products',
      label: 'محصولات',
      icon: Package,
      iconBg: 'bg-[#FEF3C7] text-[#A26815]',
      onClick: () => navigate('products'),
    },
    {
      id: 'services',
      label: 'خدمات',
      icon: Wrench,
      iconBg: 'bg-[#F4E8FF] text-[#7A44BF]',
      onClick: () => navigate('services'),
    },
    {
      id: 'bank',
      label: 'حساب بانکی',
      icon: Landmark,
      iconBg: 'bg-[#FFEDD5] text-[#B85925]',
      onClick: () => navigate('payment-accounts'),
    },
    {
      id: 'settings',
      label: 'تنظیمات و مهر',
      icon: Settings,
      iconBg: 'bg-[#EEF2F7] text-[#475569]',
      onClick: () => navigate('settings'),
    },
  ];

  const monogram = (business.name || user.name || 'ف').trim().charAt(0) || 'ف';

  return (
    <div className="flex-1 bg-[#FAF8FF] pb-24" dir="rtl">
      {/* Super-App Top Header Bar */}
      <div className="px-4 pt-3 pb-3 bg-white/90 backdrop-blur-md border-b border-[#EDE8F8] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('settings')}
          className="flex items-center gap-2.5 text-right min-w-0"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#ECE6FE] text-[#5342B8] border border-[#DDD4FA] flex items-center justify-center font-black text-base shrink-0">
            {monogram}
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-black text-[#241D42] truncate leading-snug">
              {business.name || 'نام فروشگاه را ثبت کنید'}
            </h1>
            <p className="text-[11px] text-[#6A608E] truncate">
              {user.name
                ? `${user.name}${user.role ? ` · ${user.role}` : ''}`
                : 'برای تکمیل مشخصات فروشگاه لمس کنید'}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('invoices')}
            aria-label="جستجو در اسناد"
            className="w-9 h-9 rounded-xl bg-[#F4F0FC] hover:bg-[#EAE4FA] text-[#5342B8] flex items-center justify-center transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('settings')}
            aria-label="تنظیمات"
            className="w-9 h-9 rounded-xl bg-[#F4F0FC] hover:bg-[#EAE4FA] text-[#5342B8] flex items-center justify-center transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Hero Account / Balance Card (Soft Pastel Lavender-Sky-Blush Gradient) */}
        <section className="rounded-[28px] bg-gradient-to-br from-[#ECE6FE] via-[#E5F3FC] to-[#FCEAF3] border border-[#DDD4FA] text-[#241D42] p-4.5 shadow-sm relative overflow-hidden">
          <div className="relative z-10 space-y-3.5">
            {/* Top Meta Row */}
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#4C4278]">حساب فروش و وصول مطالبات</span>
              <span className="font-mono text-[#5B5086] tabular-nums">
                {formatPersianNumber(invoices.length)} فاکتور · {formatPersianNumber(quotations.length)} پیش‌فروش
              </span>
            </div>

            {/* Main Balance Figure */}
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="text-[11px] text-[#63588F] block mb-0.5">مجموع دریافتی تاییدشده</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black font-mono text-[#241D42] tabular-nums">
                    {formatPersianNumber(stats.totalPaid.toLocaleString('en-US'))}
                  </span>
                  <span className="text-xs font-bold text-[#5342B8]">ریال</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('invoices')}
                className="text-[11px] font-bold text-[#5342B8] hover:text-[#3A2B96] flex items-center gap-0.5 shrink-0 transition-colors"
              >
                <span>گزارش اسناد</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Pastel Gauge Progress Bar */}
            <div className="bg-white/70 border border-white/80 rounded-2xl p-3 space-y-2 backdrop-blur-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#4C4278] font-medium">درصد وصول از کل فروش</span>
                <span className="font-mono font-black text-[#5342B8] tabular-nums">
                  {formatPersianNumber(stats.collectionRate)}٪
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#E6E0F8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#7A68E8] transition-all duration-500"
                  style={{ width: `${stats.collectionRate}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#5D5285] pt-0.5 tabular-nums">
                <span>کل صادره: {formatCurrency(stats.totalInvoiced)}</span>
                <span>مانده: {formatCurrency(stats.totalRemaining)}</span>
              </div>
            </div>

            {/* Dual Hero Actions */}
            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={() => startCreateDocument('invoice')}
                className="py-2.5 px-3 rounded-2xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-[0.98] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all whitespace-nowrap"
              >
                <FilePlus className="w-4 h-4 stroke-[2.2]" />
                <span>فاکتور فروش جدید</span>
              </button>

              <button
                type="button"
                onClick={() => startCreateDocument('quotation')}
                className="py-2.5 px-3 rounded-2xl bg-white/85 hover:bg-white active:scale-[0.98] text-[#3F328F] border border-[#D7CEF7] font-bold text-xs flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
              >
                <FileCheck2 className="w-4 h-4 stroke-[2.2]" />
                <span>فاکتور پیش‌فروش</span>
              </button>
            </div>
          </div>
        </section>

        {/* Super-App Quick Services Grid (4x2 Pastel Squircles) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-xs font-black text-[#241D42]">سرویس‌های سریع</h2>
            <span className="text-[11px] text-[#6A608E] tabular-nums">
              {formatPersianNumber(customers.length)} مشتری · {formatPersianNumber(products.length)} کالا و خدمت
            </span>
          </div>

          <div className="bg-white rounded-3xl border border-[#ECE7F8] p-3.5 shadow-2xs grid grid-cols-4 gap-y-4 gap-x-2">
            {quickServices.map((srv) => {
              const Icon = srv.icon;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={srv.onClick}
                  className="flex flex-col items-center justify-start gap-1.5 active:scale-95 transition-transform group"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${srv.iconBg}`}
                  >
                    <Icon className="w-5 h-5 stroke-[2.1]" />
                  </div>
                  <span className="text-[11px] font-bold text-[#372E61] whitespace-nowrap leading-tight">
                    {srv.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Horizontal Action Highlights (Pastel Feature Cards) */}
        <section className="flex gap-2.5 overflow-x-auto pb-1 -mx-4 px-4">
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="min-w-[215px] bg-white rounded-2xl border border-[#ECE7F8] p-3 flex items-center justify-between gap-2.5 text-right shrink-0 active:scale-[0.98] transition-all shadow-2xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#ECE6FE] text-[#5B49C6] flex items-center justify-center shrink-0">
                <LayoutTemplate className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-black text-[#241D42] block truncate">قالب‌های چاپی</span>
                <span className="text-[10px] text-[#6A608E] block truncate">عمودی و افقی با پیش‌نمایش</span>
              </div>
            </div>
            <ArrowUpLeft className="w-4 h-4 text-[#9B91C2] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigate('quotations')}
            className="min-w-[215px] bg-white rounded-2xl border border-[#ECE7F8] p-3 flex items-center justify-between gap-2.5 text-right shrink-0 active:scale-[0.98] transition-all shadow-2xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#B8477D] flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-black text-[#241D42] block truncate">مدیریت پیش‌فروش</span>
                <span className="text-[10px] text-[#6A608E] block truncate">
                  {formatPersianNumber(quotations.length)} پیش‌فاکتور ثبت‌شده
                </span>
              </div>
            </div>
            <ArrowUpLeft className="w-4 h-4 text-[#9B91C2] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigate('payment-accounts')}
            className="min-w-[215px] bg-white rounded-2xl border border-[#ECE7F8] p-3 flex items-center justify-between gap-2.5 text-right shrink-0 active:scale-[0.98] transition-all shadow-2xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#E4F7F0] text-[#1E8268] flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-black text-[#241D42] block truncate">حساب پیش‌فرض واریز</span>
                <span className="text-[10px] text-[#6A608E] block truncate">
                  {defaultAccount ? `${defaultAccount.title} · ${defaultAccount.bankName}` : 'افزودن شماره کارت یا شبا'}
                </span>
              </div>
            </div>
            <ArrowUpLeft className="w-4 h-4 text-[#9B91C2] shrink-0" />
          </button>
        </section>

        {/* Segmented Recent Activity Feed */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-xs font-black text-[#241D42]">اسناد و تراکنش‌های اخیر</h2>
            <button
              type="button"
              onClick={() => navigate('invoices')}
              className="text-xs font-bold text-[#5342B8] hover:text-[#3A2B96] flex items-center gap-0.5"
            >
              <span>مشاهده همه</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Segmented Filter */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#EFEBF9] rounded-2xl">
            {[
              { id: 'all', label: 'همه' },
              { id: 'invoice', label: 'فاکتور فروش' },
              { id: 'quotation', label: 'پیش‌فروش' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivityFilter(tab.id as any)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all whitespace-nowrap ${
                  activityFilter === tab.id
                    ? 'bg-white text-[#5342B8] shadow-xs'
                    : 'text-[#6A608E] hover:text-[#241D42]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {recentDocuments.length > 0 ? (
            <div className="bg-white rounded-3xl border border-[#ECE7F8] divide-y divide-[#F4F0FC] shadow-2xs overflow-hidden">
              {recentDocuments.map((doc) => {
                const statusInfo = getStatusText(doc.status, doc.kind);
                const kindLabel = doc.kind === 'quotation' ? 'پیش‌فروش' : 'فاکتور فروش';

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => navigate('invoice-detail', { invoiceId: doc.id })}
                    className="w-full p-3.5 hover:bg-[#FAF8FF] active:bg-[#F3EFFE] transition-colors flex items-center justify-between gap-3 text-right"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          doc.kind === 'quotation'
                            ? 'bg-[#FCE7F3] text-[#B8477D]'
                            : 'bg-[#ECE6FE] text-[#5B49C6]'
                        }`}
                      >
                        {doc.kind === 'quotation' ? (
                          <FileCheck2 className="w-4.5 h-4.5" />
                        ) : (
                          <FileText className="w-4.5 h-4.5" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-black text-[#241D42] truncate">
                          {doc.customer?.name || 'مشتری مستقیم'}
                        </p>
                        <p className="text-[11px] text-[#6A608E] mt-0.5 truncate">
                          <span className="font-mono font-bold text-[#473B75]">{doc.number}</span>
                          <span> · {kindLabel} · {doc.issueDate}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-left shrink-0">
                      <span className="text-xs font-black font-mono text-[#241D42] block tabular-nums">
                        {formatCurrency(doc.grandTotal)}
                      </span>
                      <span className={`text-[10px] font-bold block mt-0.5 ${statusInfo.cls}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 bg-white rounded-3xl border border-[#ECE7F8] p-5">
              <p className="text-xs text-[#6A608E]">سندی در این بخش ثبت نشده است</p>
              <button
                type="button"
                onClick={() =>
                  startCreateDocument(activityFilter === 'quotation' ? 'quotation' : 'invoice')
                }
                className="mt-3 text-xs font-bold text-white bg-[#7261DF] hover:bg-[#6250D0] px-4 py-2 rounded-xl"
              >
                + صدور اولین {activityFilter === 'quotation' ? 'فاکتور پیش‌فروش' : 'فاکتور فروش'}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
