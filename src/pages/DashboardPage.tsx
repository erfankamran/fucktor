import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  TrendingUp,
  CreditCard,
  Clock,
  AlertCircle,
  Plus,
  ArrowLeft,
  Calendar,
  Users,
  Package,
  FileCheck2,
  ChevronRight,
  ExternalLink,
  DollarSign,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { invoices, customers, navigate, business, payments } = useApp();
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'year'>('month');

  // Calculate high-level financial metrics from live invoices
  const totalSales = invoices.reduce((acc, curr) => acc + curr.grandTotal, 0);
  const paidSales = invoices
    .filter((i) => i.status === 'paid')
    .reduce((acc, curr) => acc + curr.grandTotal, 0) +
    invoices.filter((i) => i.status === 'partial').reduce((acc, curr) => acc + (curr.paidAmount || 0), 0);
  
  const pendingSales = Math.max(0, totalSales - paidSales);
  const overdueCount = invoices.filter((i) => i.status === 'overdue').length;

  const recentInvoices = invoices.slice(0, 5);
  const outstandingInvoices = invoices.filter(
    (i) => i.status === 'sent' || i.status === 'viewed' || i.status === 'overdue'
  );

  // 7-day sales graph mock points matching the user image
  const chartPoints = [
    { day: '۲۱', amount: 14, label: '۱۴ م' },
    { day: '۲۲', amount: 25, label: '۲۵ م' },
    { day: '۲۳', amount: 18, label: '۱۸ م' },
    { day: '۲۴', amount: 22, label: '۲۲ م' },
    { day: '۲۵', amount: 35, label: '۳۵ م' },
    { day: '۲۶', amount: 28, label: '۲۸ م' },
    { day: '۲۷', amount: 42, label: '۴۲ م' },
  ];

  const maxChart = Math.max(...chartPoints.map((p) => p.amount));

  return (
    <div className="space-y-6 pb-12">
      {/* Top Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            داشبورد مدیریت فروش
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            خلاصه وضعیت مالی و فعالیت‌های فروشگاه {business.name}
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {/* Date Selector */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-600">
            <button
              onClick={() => setDateRange('week')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                dateRange === 'week' ? 'bg-white text-slate-900 shadow-2xs' : 'hover:text-slate-900'
              }`}
            >
              ۷ روز
            </button>
            <button
              onClick={() => setDateRange('month')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                dateRange === 'month' ? 'bg-white text-slate-900 shadow-2xs' : 'hover:text-slate-900'
              }`}
            >
              ۳۰ روز اخیر
            </button>
            <button
              onClick={() => setDateRange('year')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                dateRange === 'year' ? 'bg-white text-slate-900 shadow-2xs' : 'hover:text-slate-900'
              }`}
            >
              امسال
            </button>
          </div>

          <button
            onClick={() => navigate('create-invoice')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>ایجاد فاکتور</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards (Exact matching of mockup) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Sales */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">فروش کل</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-black text-slate-900 font-mono tracking-tight">
            {formatCurrency(totalSales)}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-2">
            <span>+۱۲.۴٪</span>
            <span className="text-slate-400 font-normal">نسبت به دوره قبل</span>
          </div>
        </div>

        {/* Paid */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">دریافت شده</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-black text-slate-900 font-mono tracking-tight">
            {formatCurrency(paidSales)}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-2">
            <span>۷۷.۱٪</span>
            <span className="text-slate-400 font-normal">تسویه نقدی</span>
          </div>
        </div>

        {/* Outstanding */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">پرداخت نشده</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-black text-slate-900 font-mono tracking-tight">
            {formatCurrency(pendingSales)}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-rose-500 font-semibold mt-2">
            <span>-۲٪</span>
            <span className="text-slate-400 font-normal">در انتظار واریز</span>
          </div>
        </div>

        {/* Overdue */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">فاکتورهای معوق</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-black text-slate-900 font-mono tracking-tight">
            {formatPersianNumber(overdueCount)} <span className="text-sm font-bold text-slate-500">فقره</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-rose-600 font-semibold mt-2">
            <span>نیازمند پیگیری</span>
            <span className="text-slate-400 font-normal">موعد گذشته</span>
          </div>
        </div>
      </div>

      {/* Chart Section: Sales Over 7 Days + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart (2 cols on lg) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900">
                فروش در ۷ روز گذشته
              </h3>
              <p className="text-xs text-slate-400">نمودار حجم فروش روزانه فاکتورهای رسمی (میلیون ریال)</p>
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
              میانگین روزانه: ۲۶ م
            </span>
          </div>

          {/* SVG Smooth Area / Line Chart */}
          <div className="h-48 w-full relative pt-4 pb-2">
            <div className="flex items-end justify-between h-36 gap-2 sm:gap-4 px-2">
              {chartPoints.map((point, index) => {
                const heightPercent = (point.amount / maxChart) * 100;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2 group relative">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-900 text-white text-[10px] font-mono py-0.5 px-2 rounded-md shadow pointer-events-none whitespace-nowrap z-10">
                      {point.amount} میلیون ریال
                    </div>

                    <div className="w-full bg-slate-100 h-32 rounded-xl flex items-end overflow-hidden p-1">
                      <div
                        className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-lg group-hover:from-blue-700 group-hover:to-blue-500 transition-all duration-300"
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">{point.day}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions Area */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-1">
              عملیات سریع
            </h3>
            <p className="text-xs text-slate-400 mb-4">دسترسی سریع به بخش‌های پرکاربرد سیستم</p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => navigate('create-invoice')}
                className="p-3 bg-blue-50 hover:bg-blue-100/80 text-blue-900 rounded-xl border border-blue-100 text-right transition-all flex flex-col gap-2 group"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                  <Plus className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold">فاکتور جدید</span>
              </button>

              <button
                onClick={() => navigate('customers')}
                className="p-3 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 rounded-xl border border-emerald-100 text-right transition-all flex flex-col gap-2 group"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold">مشتری جدید</span>
              </button>

              <button
                onClick={() => navigate('products')}
                className="p-3 bg-purple-50 hover:bg-purple-100/80 text-purple-900 rounded-xl border border-purple-100 text-right transition-all flex flex-col gap-2 group"
              >
                <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                  <Package className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold">کالا یا خدمت</span>
              </button>

              <button
                onClick={() => navigate('quotations')}
                className="p-3 bg-amber-50 hover:bg-amber-100/80 text-amber-900 rounded-xl border border-amber-100 text-right transition-all flex flex-col gap-2 group"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold">پیش‌فاکتور</span>
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-center">
            <button
              onClick={() => navigate('reports')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center justify-center gap-1 mx-auto"
            >
              <span>مشاهده گزارش کامل و تفصیلی</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Sections: Recent Invoices & Outstanding Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices Table (2 cols on lg) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900">
                فاکتورهای اخیر
              </h3>
              <p className="text-xs text-slate-400">آخرین فاکتورهای صادر شده در سیستم</p>
            </div>
            <button
              onClick={() => navigate('invoices')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              مشاهده همه
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 overflow-x-auto">
            {recentInvoices.map((inv) => (
              <div
                key={inv.id}
                onClick={() => navigate('invoice-detail', { invoiceId: inv.id })}
                className="p-3.5 sm:p-4 hover:bg-slate-50/80 cursor-pointer transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-600 flex items-center justify-center text-xs font-black shrink-0 font-mono transition-colors">
                    #
                  </div>
                  <div className="truncate">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900 font-mono group-hover:text-blue-600 transition-colors">
                        {inv.number}
                      </span>
                      <span className="text-xs text-slate-600 font-medium truncate">
                        {inv.customer?.name}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 mt-0.5 block">
                      تاریخ: {inv.issueDate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <div className="text-left">
                    <span className="font-black text-xs sm:text-sm text-slate-900 font-mono block">
                      {formatCurrency(inv.grandTotal, inv.currency)}
                    </span>
                  </div>
                  <StatusBadge status={inv.status} size="sm" />
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 transition-colors rotate-180 hidden sm:block" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Outstanding Payments List */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm sm:text-base text-slate-900">
                  پرداخت‌های معوق
                </h3>
                <p className="text-xs text-slate-400">فاکتورهای در انتظار تسویه مشتریان</p>
              </div>
              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                {outstandingInvoices.length} فقره
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {outstandingInvoices.slice(0, 4).map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => navigate('invoice-detail', { invoiceId: inv.id })}
                  className="p-3.5 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      {inv.customer?.name}
                    </span>
                    <span className="text-xs font-bold font-mono text-slate-900">
                      {formatCurrency(inv.grandTotal - (inv.paidAmount || 0))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-400">
                    <span>فاکتور {inv.number}</span>
                    <span className={inv.status === 'overdue' ? 'text-rose-500 font-semibold' : ''}>
                      سررسید: {inv.dueDate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 border-t border-slate-100 text-center">
            <button
              onClick={() => navigate('payments')}
              className="text-xs font-bold text-slate-600 hover:text-slate-900"
            >
              مدیریت تمام پرداخت‌ها و تراکنش‌ها
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
