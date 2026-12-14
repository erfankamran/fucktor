import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import {
  TrendingUp,
  CreditCard,
  Clock,
  PieChart,
  BarChart3,
  Download,
  Calendar,
  Building,
  Package,
  FileSpreadsheet,
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { invoices, customers, products, payments } = useApp();
  const [period, setPeriod] = useState<'month' | 'quarter' | 'year'>('month');

  // Core metrics
  const totalSales = invoices.reduce((acc, curr) => acc + curr.grandTotal, 0);
  const totalTax = invoices.reduce((acc, curr) => acc + curr.taxTotal, 0);
  const totalDiscount = invoices.reduce((acc, curr) => acc + curr.discountTotal, 0);
  const paidSales = invoices
    .filter((i) => i.status === 'paid')
    .reduce((acc, curr) => acc + curr.grandTotal, 0) +
    invoices.filter((i) => i.status === 'partial').reduce((acc, curr) => acc + (curr.paidAmount || 0), 0);
  const pendingSales = Math.max(0, totalSales - paidSales);

  // Top Customers calculation
  const customerSalesMap: { [id: string]: { name: string; total: number; count: number } } = {};
  invoices.forEach((inv) => {
    const id = inv.customerId || 'unknown';
    if (!customerSalesMap[id]) {
      customerSalesMap[id] = {
        name: inv.customer?.name || 'مشتری نامشخص',
        total: 0,
        count: 0,
      };
    }
    customerSalesMap[id].total += inv.grandTotal;
    customerSalesMap[id].count += 1;
  });

  const topCustomers = Object.values(customerSalesMap)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  // Monthly breakdown mock
  const monthlyData = [
    { month: 'آبان', sales: 48000000, paid: 42000000 },
    { month: 'آذر', sales: 62000000, paid: 55000000 },
    { month: 'دی', sales: 85000000, paid: 72000000 },
    { month: 'بهمن', sales: 94000000, paid: 88000000 },
    { month: 'اسفند', sales: 135000000, paid: 110000000 },
    { month: 'فروردین', sales: 124500000, paid: 96000000 },
  ];

  const maxMonth = Math.max(...monthlyData.map((m) => m.sales));

  const handleExportCSV = () => {
    // Generate simple CSV download of sales
    let csvContent = 'data:text/csv;charset=utf-8,\uFEFF';
    csvContent += 'شماره فاکتور,خریدار,تاریخ,مبلغ کل,مالیات,وضعیت\n';
    invoices.forEach((inv) => {
      csvContent += `${inv.number},${inv.customer?.name || ''},${inv.issueDate},${inv.grandTotal},${inv.taxTotal},${inv.status}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `factorpro_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            گزارش‌های مالی و فروش
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            آمار تحلیلی عملکرد فروشگاه، سودآوری، مالیات ارزش افزوده و سهم مشتریان
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-700 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs transition-all self-start sm:self-auto"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          <span>خروجی اکسل (CSV)</span>
        </button>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs text-slate-400 font-medium block mb-1">
            مجموع حجم ناخالص فروش
          </span>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {formatCurrency(totalSales)}
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            مجموع مبالغ کلیه فاکتورهای رسمی و عادی
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs text-slate-400 font-medium block mb-1">
            مالیات ارزش افزوده (۱۰٪)
          </span>
          <div className="text-2xl font-black text-blue-600 font-mono">
            {formatCurrency(totalTax)}
          </div>
          <p className="text-[11px] text-blue-500 mt-2">
            قابل اظهار در سامانه مودیان و سازمان امور مالیاتی
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs text-slate-400 font-medium block mb-1">
            تخفیفات اعطا شده به مشتریان
          </span>
          <div className="text-2xl font-black text-rose-600 font-mono">
            {formatCurrency(totalDiscount)}
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            مجموع تخفیف‌های مستقیم و ردیفی
          </p>
        </div>
      </div>

      {/* Monthly Sales Comparison Bar Chart */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              روند فروش و وصولی در ۶ ماه گذشته
            </h3>
            <p className="text-xs text-slate-400">مقایسه فروش کل (آبی) و مبالغ نقد شده (سبز)</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-blue-600">
              <span className="w-3 h-3 rounded-md bg-blue-600" />
              فروش کل
            </span>
            <span className="flex items-center gap-1.5 text-emerald-600">
              <span className="w-3 h-3 rounded-md bg-emerald-500" />
              وصول شده
            </span>
          </div>
        </div>

        <div className="pt-6 pb-2">
          <div className="flex items-end justify-between h-48 gap-3 sm:gap-6 px-2 sm:px-6">
            {monthlyData.map((m, idx) => {
              const salesHeight = (m.sales / maxMonth) * 100;
              const paidHeight = (m.paid / maxMonth) * 100;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="w-full flex items-end justify-center gap-1.5 h-40">
                    {/* Sales bar */}
                    <div
                      className="w-full max-w-[28px] bg-blue-500 hover:bg-blue-600 rounded-t-lg transition-all"
                      style={{ height: `${salesHeight}%` }}
                      title={`فروش کل: ${formatCurrency(m.sales)}`}
                    />
                    {/* Paid bar */}
                    <div
                      className="w-full max-w-[28px] bg-emerald-500 hover:bg-emerald-600 rounded-t-lg transition-all"
                      style={{ height: `${paidHeight}%` }}
                      title={`دریافت شده: ${formatCurrency(m.paid)}`}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-600">{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Customers & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Building className="w-4 h-4 text-blue-600" />
            مشتریان برتر بر اساس ارزش خرید
          </h3>

          <div className="divide-y divide-slate-100">
            {topCustomers.map((cust, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{cust.name}</h4>
                    <span className="text-[10px] text-slate-400">
                      {formatPersianNumber(cust.count)} فاکتور ثبت شده
                    </span>
                  </div>
                </div>

                <span className="font-bold font-mono text-xs text-slate-900">
                  {formatCurrency(cust.total)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-4 h-4 text-purple-600" />
            پرفروش‌ترین کالاها و خدمات
          </h3>

          <div className="divide-y divide-slate-100">
            {products.slice(0, 5).map((prod, idx) => (
              <div key={prod.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-xs">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{prod.name}</h4>
                    <span className="text-[10px] text-slate-400">دسته: {prod.category}</span>
                  </div>
                </div>

                <span className="font-bold font-mono text-xs text-slate-900">
                  {formatCurrency(prod.unitPrice)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
