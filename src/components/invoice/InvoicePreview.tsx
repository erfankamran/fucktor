import React from 'react';
import { Invoice, InvoiceTemplateType } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatPersianNumber, numberToWordsPersian } from '../../data/mockData';
import { Building2, Phone, Mail, MapPin, Calendar, CheckCircle2, QrCode } from 'lucide-react';

interface InvoicePreviewProps {
  invoice: Invoice;
  customTemplate?: InvoiceTemplateType;
  accentColor?: string;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  invoice,
  customTemplate,
  accentColor,
}) => {
  const { business } = useApp();
  const template = customTemplate || invoice.template || 'modern';
  const themeColor = accentColor || invoice.accentColor || business.accentColor || '#2563EB';

  const customer = invoice.customer || {
    name: 'مشتری نامشخص',
    phone: '',
    email: '',
    address: 'آدرس ثبت نشده',
    economicCode: '',
    nationalId: '',
    type: 'individual',
  };

  // Modern Template
  if (template === 'modern') {
    return (
      <div
        id="printable-invoice"
        className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-200 text-slate-900 max-w-3xl mx-auto transition-all"
        dir="rtl"
      >
        {/* Top Accent Bar */}
        <div
          className="h-2.5 rounded-full w-full mb-6"
          style={{ backgroundColor: themeColor }}
        />

        {/* Header: Business & Invoice Meta */}
        <div className="flex flex-col sm:flex-row items-start justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
                style={{ backgroundColor: themeColor }}
              >
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {business.name}
                </h1>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{business.type}</p>
              </div>
            </div>

            <div className="mt-4 space-y-1 text-xs text-slate-500">
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{business.address}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{business.phone}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{business.email}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 min-w-[200px] text-left sm:text-right">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-slate-400">شماره فاکتور:</span>
              <span className="text-base font-black text-slate-900 font-mono tracking-wider">
                {invoice.number}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600 mb-1">
              <span>تاریخ صدور:</span>
              <span className="font-semibold text-slate-800">{invoice.issueDate}</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600 mb-1">
              <span>تاریخ سررسید:</span>
              <span className="font-semibold text-slate-800">{invoice.dueDate}</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span>وضعیت تسویه:</span>
              <span
                className="font-bold text-xs px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: invoice.status === 'paid' ? '#ECFDF5' : '#FEF3C7',
                  color: invoice.status === 'paid' ? '#047857' : '#B45309',
                }}
              >
                {invoice.status === 'paid' ? 'پرداخت شده' : 'در انتظار پرداخت'}
              </span>
            </div>
          </div>
        </div>

        {/* Customer Information Card */}
        <div className="my-6 p-4 rounded-xl bg-slate-50/70 border border-slate-100 flex flex-col sm:flex-row items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              اطلاعات خریدار / مشتری:
            </span>
            <h3 className="text-base font-bold text-slate-900">
              {customer.name} {customer.companyName ? `(${customer.companyName})` : ''}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{customer.address}</p>
          </div>
          <div className="text-xs text-slate-500 space-y-1 sm:text-left">
            <p>
              تلفن تماس: <span className="font-semibold text-slate-700">{customer.phone}</span>
            </p>
            {customer.nationalId && (
              <p>
                کد ملی / شناسه: <span className="font-semibold text-slate-700">{customer.nationalId}</span>
              </p>
            )}
            {customer.economicCode && (
              <p>
                کد اقتصادی: <span className="font-semibold text-slate-700">{customer.economicCode}</span>
              </p>
            )}
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto my-6">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 text-slate-500 font-bold">
                <th className="py-3 px-2 w-10 text-center">#</th>
                <th className="py-3 px-3">شرح کالا / خدمات</th>
                <th className="py-3 px-2 text-center w-20">تعداد</th>
                <th className="py-3 px-2 text-center w-16">واحد</th>
                <th className="py-3 px-3 text-left">قیمت واحد (ریال)</th>
                <th className="py-3 px-3 text-left">تخفیف</th>
                <th className="py-3 px-3 text-left">مبلغ کل (ریال)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item, idx) => (
                <tr key={item.id || idx} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-2 text-center text-slate-400 font-medium">
                    {formatPersianNumber(idx + 1)}
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-bold text-slate-900">{item.title}</p>
                    {item.description && (
                      <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-2 text-center font-bold text-slate-800">
                    {formatPersianNumber(item.quantity)}
                  </td>
                  <td className="py-3.5 px-2 text-center text-slate-500">{item.unit || 'عدد'}</td>
                  <td className="py-3.5 px-3 text-left font-medium text-slate-700 font-mono">
                    {item.unitPrice.toLocaleString('fa-IR')}
                  </td>
                  <td className="py-3.5 px-3 text-left text-slate-500 font-mono">
                    {item.discount ? item.discount.toLocaleString('fa-IR') : '۰'}
                  </td>
                  <td className="py-3.5 px-3 text-left font-bold text-slate-900 font-mono">
                    {item.total.toLocaleString('fa-IR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Totals & Bank Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          {/* Bank & Payment info */}
          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100 space-y-2 text-xs">
            <span className="font-bold text-slate-800 block text-sm mb-2">اطلاعات واریز و پرداخت:</span>
            <p className="text-slate-600">
              بانک مقصد: <span className="font-bold text-slate-800">{business.bankName}</span>
            </p>
            <p className="text-slate-600">
              شماره کارت: <span className="font-bold text-slate-900 font-mono tracking-wider">{business.cardNumber}</span>
            </p>
            <p className="text-slate-600 break-all">
              شماره شبا: <span className="font-bold text-slate-900 font-mono text-[11px]">{business.shabaNumber}</span>
            </p>
            <p className="text-slate-600">
              بنام: <span className="font-bold text-slate-800">{business.accountHolder}</span>
            </p>
            {invoice.paymentTerms && (
              <p className="text-blue-700 font-medium pt-1">شرایط: {invoice.paymentTerms}</p>
            )}
          </div>

          {/* Totals Breakdown */}
          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between text-slate-600">
              <span>جمع اقلام:</span>
              <span className="font-bold font-mono text-slate-800">
                {invoice.subtotal.toLocaleString('fa-IR')} ریال
              </span>
            </div>
            {invoice.discountTotal > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>تخفیف کل:</span>
                <span className="font-bold font-mono">
                  - {invoice.discountTotal.toLocaleString('fa-IR')} ریال
                </span>
              </div>
            )}
            {invoice.taxTotal > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>مالیات و عوارض ارزش افزوده (۱۰٪):</span>
                <span className="font-bold font-mono text-slate-800">
                  {invoice.taxTotal.toLocaleString('fa-IR')} ریال
                </span>
              </div>
            )}
            {invoice.shippingFee > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>هزینه ارسال / خدمات:</span>
                <span className="font-bold font-mono text-slate-800">
                  {invoice.shippingFee.toLocaleString('fa-IR')} ریال
                </span>
              </div>
            )}

            <div
              className="flex justify-between items-center p-3.5 rounded-xl text-white font-bold text-base mt-2 shadow-xs"
              style={{ backgroundColor: themeColor }}
            >
              <span>مبلغ نهایی قابل پرداخت:</span>
              <span className="text-lg font-black font-mono">
                {invoice.grandTotal.toLocaleString('fa-IR')} ریال
              </span>
            </div>

            <div className="text-left text-[11px] text-slate-500 font-medium pt-1">
              مبلغ به حروف: {numberToWordsPersian(invoice.grandTotal)}
            </div>
          </div>
        </div>

        {/* Notes & Footer */}
        {(invoice.notes || business.footerText) && (
          <div className="mt-8 pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed space-y-1">
            {invoice.notes && (
              <p>
                <strong className="text-slate-700">توضیحات: </strong>
                {invoice.notes}
              </p>
            )}
            <p className="text-[11px] text-slate-400 mt-2">{business.footerText}</p>
          </div>
        )}

        {/* QR Code & Signature Row */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex items-end justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <QrCode className="w-12 h-12 text-slate-800 p-1 bg-slate-50 border rounded-lg" />
            <div>
              <p className="font-bold text-slate-700">کد اعتبارسنجی فاکتور</p>
              <p className="text-[10px]">استعلام آنلاین: {business.website || 'pars-tech.ir'}</p>
            </div>
          </div>

          <div className="text-center">
            <div className="w-32 sm:w-40 h-16 border-b border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-300">
              مهر و امضای فروشنده
            </div>
            <span className="text-[11px] font-bold text-slate-600 mt-1 block">
              {business.name}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Minimal Template (Clean, airy, sleek typography)
  if (template === 'minimal') {
    return (
      <div
        id="printable-invoice"
        className="bg-white p-6 sm:p-12 shadow-sm border border-slate-200 text-slate-900 max-w-3xl mx-auto"
        dir="rtl"
      >
        <div className="flex justify-between items-start border-b border-slate-900 pb-6 mb-8">
          <div>
            <h1 className="text-3xl font-light text-slate-900">{business.name}</h1>
            <p className="text-xs text-slate-500 mt-1">{business.phone} • {business.email}</p>
            <p className="text-xs text-slate-500">{business.address}</p>
          </div>
          <div className="text-left">
            <div className="text-2xl font-mono font-bold tracking-widest text-slate-900">
              {invoice.number}
            </div>
            <p className="text-xs text-slate-500 mt-1">تاریخ: {invoice.issueDate}</p>
            <p className="text-xs text-slate-500">سررسید: {invoice.dueDate}</p>
          </div>
        </div>

        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-slate-400 block mb-1">صورتحساب برای:</span>
          <p className="text-lg font-bold text-slate-900">{customer.name}</p>
          <p className="text-xs text-slate-600">{customer.address}</p>
          <p className="text-xs text-slate-500 mt-0.5">{customer.phone}</p>
        </div>

        <table className="w-full text-right text-xs sm:text-sm mb-8">
          <thead>
            <tr className="border-b border-slate-300 text-slate-400 font-normal">
              <th className="py-2">شرح</th>
              <th className="py-2 text-center w-16">تعداد</th>
              <th className="py-2 text-left w-28">قیمت واحد</th>
              <th className="py-2 text-left w-28">مجموع</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoice.items.map((item, idx) => (
              <tr key={item.id || idx}>
                <td className="py-3 font-medium text-slate-800">{item.title}</td>
                <td className="py-3 text-center text-slate-600">{formatPersianNumber(item.quantity)}</td>
                <td className="py-3 text-left font-mono">{item.unitPrice.toLocaleString('fa-IR')}</td>
                <td className="py-3 text-left font-mono font-bold">{item.total.toLocaleString('fa-IR')}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end pt-4 border-t border-slate-900 mb-8">
          <div className="w-64 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">جمع:</span>
              <span className="font-mono font-bold">{invoice.subtotal.toLocaleString('fa-IR')} ریال</span>
            </div>
            {invoice.discountTotal > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>تخفیف:</span>
                <span className="font-mono">- {invoice.discountTotal.toLocaleString('fa-IR')} ریال</span>
              </div>
            )}
            {invoice.taxTotal > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>مالیات (۱۰٪):</span>
                <span className="font-mono">{invoice.taxTotal.toLocaleString('fa-IR')} ریال</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold pt-2 border-t border-slate-200">
              <span>مبلغ کل:</span>
              <span className="font-mono">{invoice.grandTotal.toLocaleString('fa-IR')} ریال</span>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 border-t border-slate-100 pt-4">
          <p>{business.footerText}</p>
        </div>
      </div>
    );
  }

  // Classic / Official Corporate Template (فاکتور رسمی دارایی و شرکت‌ها)
  return (
    <div
      id="printable-invoice"
      className="bg-white p-6 sm:p-8 shadow-sm border-2 border-slate-800 text-slate-900 max-w-3xl mx-auto text-xs"
      dir="rtl"
    >
      {/* Official Header */}
      <div className="text-center border-b-2 border-slate-800 pb-4 mb-4">
        <h1 className="text-lg sm:text-xl font-black text-slate-900">
          صورتحساب فروش کالا و ارائه خدمات
        </h1>
        <p className="text-[11px] text-slate-600 font-bold mt-1">
          (موضوع ماده ۱۹ قانون مالیات بر ارزش افزوده)
        </p>
        <div className="flex justify-between items-center mt-3 text-[11px]">
          <div>
            شماره فاکتور: <strong className="font-mono font-bold text-sm">{invoice.number}</strong>
          </div>
          <div>
            تاریخ صدور: <strong className="font-bold">{invoice.issueDate}</strong>
          </div>
          <div>
            کد پیگیری: <strong className="font-mono">۴۹۸۲۱-FA</strong>
          </div>
        </div>
      </div>

      {/* Seller Box */}
      <div className="border border-slate-800 rounded-sm p-3 mb-3 bg-slate-50/40">
        <span className="font-black text-slate-900 block mb-1 text-[11px] border-b border-slate-300 pb-1">
          مشخصات فروشنده:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
          <p>
            نام / شرکت: <strong>{business.legalName || business.name}</strong>
          </p>
          <p>
            شناسه ملی: <strong>{business.nationalId || '۱۰۱۰۲۳۴۵۶۷۸'}</strong>
          </p>
          <p>
            کد اقتصادی: <strong>{business.economicCode || '۴۱۱۵۶۷۸۹۳۴۵۲'}</strong>
          </p>
          <p className="sm:col-span-2">
            نشانی: <span>{business.address}</span>
          </p>
          <p>
            تلفن: <span>{business.phone}</span>
          </p>
        </div>
      </div>

      {/* Buyer Box */}
      <div className="border border-slate-800 rounded-sm p-3 mb-3 bg-slate-50/40">
        <span className="font-black text-slate-900 block mb-1 text-[11px] border-b border-slate-300 pb-1">
          مشخصات خریدار:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
          <p>
            نام خریدار: <strong>{customer.name}</strong>
          </p>
          <p>
            شناسه ملی / کد ملی: <strong>{customer.nationalId || '---'}</strong>
          </p>
          <p>
            کد اقتصادی: <strong>{customer.economicCode || '---'}</strong>
          </p>
          <p className="sm:col-span-2">
            نشانی: <span>{customer.address}</span>
          </p>
          <p>
            تلفن: <span>{customer.phone}</span>
          </p>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full text-right border-collapse border border-slate-800 mb-4 text-[11px]">
        <thead>
          <tr className="bg-slate-100 border-b border-slate-800 text-center font-bold">
            <th className="border border-slate-800 p-2 w-8">ردیف</th>
            <th className="border border-slate-800 p-2 text-right">شرح کالا یا خدمات</th>
            <th className="border border-slate-800 p-2 w-14">تعداد</th>
            <th className="border border-slate-800 p-2 w-14">واحد</th>
            <th className="border border-slate-800 p-2 text-left">مبلغ واحد (ریال)</th>
            <th className="border border-slate-800 p-2 text-left">تخفیف</th>
            <th className="border border-slate-800 p-2 text-left">مالیات ۱۰٪</th>
            <th className="border border-slate-800 p-2 text-left">مبلغ کل (ریال)</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={item.id || idx} className="border-b border-slate-800">
              <td className="border border-slate-800 p-2 text-center">{formatPersianNumber(idx + 1)}</td>
              <td className="border border-slate-800 p-2 font-semibold">{item.title}</td>
              <td className="border border-slate-800 p-2 text-center">{formatPersianNumber(item.quantity)}</td>
              <td className="border border-slate-800 p-2 text-center">{item.unit || 'عدد'}</td>
              <td className="border border-slate-800 p-2 text-left font-mono">{item.unitPrice.toLocaleString('fa-IR')}</td>
              <td className="border border-slate-800 p-2 text-left font-mono">{item.discount.toLocaleString('fa-IR')}</td>
              <td className="border border-slate-800 p-2 text-left font-mono">
                {Math.round((item.quantity * item.unitPrice - item.discount) * 0.1).toLocaleString('fa-IR')}
              </td>
              <td className="border border-slate-800 p-2 text-left font-mono font-bold">{item.total.toLocaleString('fa-IR')}</td>
            </tr>
          ))}
          {/* Summary Row */}
          <tr className="bg-slate-50 font-bold border-t-2 border-slate-800">
            <td colSpan={7} className="border border-slate-800 p-2.5 text-right font-black">
              مجموع کل قابل پرداخت با احتساب مالیات بر ارزش افزوده:
            </td>
            <td className="border border-slate-800 p-2.5 text-left font-mono text-sm font-black">
              {invoice.grandTotal.toLocaleString('fa-IR')} ریال
            </td>
          </tr>
        </tbody>
      </table>

      {/* In Words */}
      <div className="p-2 border border-slate-800 mb-4 bg-slate-50/50 text-[11px]">
        مبلغ به حروف: <strong className="font-bold text-slate-900">{numberToWordsPersian(invoice.grandTotal)}</strong>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-4 border border-slate-800 p-4 text-center">
        <div className="h-24 flex flex-col justify-between">
          <span className="font-bold text-[11px]">امضاء و اثر انگشت خریدار:</span>
          <span className="text-[10px] text-slate-400">تحویل گرفتم</span>
        </div>
        <div className="h-24 flex flex-col justify-between border-r border-slate-800">
          <span className="font-bold text-[11px]">مهر و امضاء فروشنده:</span>
          <span className="text-[11px] font-bold text-slate-800">{business.name}</span>
        </div>
      </div>
    </div>
  );
};
