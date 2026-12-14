import React from 'react';
import { Invoice, Quotation, BusinessProfile, InvoiceTemplateType, TemplateOrientation } from '../../types';
import { formatCurrency, formatPersianNumber, numberToWordsPersian } from '../../data/mockData';
import { normalizeTemplateId } from '../../data/templateRegistry';
import { PaymentInvoiceBlock } from './PaymentInvoiceBlock';

interface PrintableInvoiceProps {
  invoice: Invoice | Quotation;
  business: BusinessProfile;
  template?: InvoiceTemplateType;
  orientation?: TemplateOrientation;
  showStamp?: boolean;
  showSignature?: boolean;
  className?: string;
  id?: string;
}

// Shared Stamp & Signature Block
export const StampSignatureBlock: React.FC<{
  business: BusinessProfile;
  showStamp: boolean;
  showSignature: boolean;
  isQuotation?: boolean;
  sellerTitle?: string;
  buyerTitle?: string;
}> = ({
  business,
  showStamp,
  showSignature,
  isQuotation = false,
  sellerTitle = 'مهر و امضای فروشنده (عرضه‌کننده)',
  buyerTitle,
}) => {
  const resolvedBuyerTitle =
    buyerTitle ||
    (isQuotation ? 'تایید و امضای سفارش‌دهنده (خریدار)' : 'نام، امضا و تایید تحویل خریدار');

  const buyerNote = isQuotation
    ? 'این پیش‌فاکتور جهت برآورد قیمت و تایید سفارش صادر شده و تا تاریخ اعتبار قید شده معتبر است.'
    : 'کالا یا خدمات قید شده در این صورتحساب به طور کامل، صحیح و سالم تحویل گردید.';

  return (
    <div className="mt-4 pt-2 border-t-2 border-slate-900 grid grid-cols-2 gap-3 text-right">
      {/* سمت خریدار */}
      <div className="border border-slate-900 p-2.5 h-28 flex flex-col justify-between bg-white text-right">
        <span className="text-[10px] font-black text-slate-900 block border-b border-slate-300 pb-1">
          {resolvedBuyerTitle}
        </span>
        <p className="text-[9px] text-slate-600 leading-relaxed">{buyerNote}</p>
        <div className="text-left text-[9px] text-slate-500 pt-1 border-t border-dashed border-slate-200">
          امضا و تاریخ تایید:
        </div>
      </div>

      {/* سمت فروشنده */}
      <div className="border border-slate-900 p-2.5 h-28 flex flex-col justify-between bg-white relative overflow-hidden text-right">
        <span className="text-[10px] font-black text-slate-900 block border-b border-slate-300 pb-1">
          {sellerTitle}
        </span>
        <div className="flex-1 relative flex items-center justify-around px-2 min-h-[44px]">
          {showStamp && business.stampUrl && (
            <div className="relative z-10 shrink-0 transform -rotate-3">
              <img
                src={business.stampUrl}
                alt="مهر فروشگاه"
                className="h-14 w-14 object-contain pointer-events-none"
              />
            </div>
          )}
          {showSignature && business.signatureUrl && (
            <div className="relative z-10 shrink-0">
              <img
                src={business.signatureUrl}
                alt="امضای فروشنده"
                className="h-12 w-24 object-contain pointer-events-none"
              />
            </div>
          )}
          {!((showStamp && business.stampUrl) || (showSignature && business.signatureUrl)) && (
            <span className="text-[10px] text-slate-400">محل مهر و امضای مجاز</span>
          )}
        </div>
        <div className="text-[9px] text-slate-700 font-bold border-t border-slate-200 pt-1 truncate">
          {business.legalName || business.name || 'فروشنده'}
        </div>
      </div>
    </div>
  );
};

export const PrintableInvoice: React.FC<PrintableInvoiceProps> = ({
  invoice,
  business,
  template,
  orientation,
  showStamp,
  showSignature,
  className = '',
  id = 'printable-invoice',
}) => {
  // Determine effective template (strictly 2 sample templates: vertical-classic or horizontal-classic)
  const resolvedOrientation: TemplateOrientation =
    orientation ||
    (template?.startsWith('horizontal-') ? 'horizontal' : undefined) ||
    (invoice.orientation as TemplateOrientation) ||
    (invoice.template?.startsWith('horizontal-') ? 'horizontal' : 'vertical');

  const effectiveTemplate =
    resolvedOrientation === 'horizontal'
      ? 'horizontal-classic'
      : normalizeTemplateId(template || invoice.template);

  const isHorizontal = effectiveTemplate === 'horizontal-classic';

  const isQuotation =
    (invoice as any).documentType === 'quotation' ||
    invoice.number.startsWith('QOT') ||
    invoice.number.startsWith('PRE');

  const docTitle = isQuotation ? 'فاکتور پیش‌فروش' : 'فاکتور فروش';
  const docSubtitle = isQuotation
    ? 'پیش‌فاکتور رسمی برآورد قیمت کالا و خدمات'
    : 'صورتحساب رسمی فروش کالا و خدمات';
  const numberLabel = isQuotation ? 'شماره پیش‌فاکتور:' : 'شماره فاکتور:';
  const dueDateOrValid = isQuotation ? (invoice as any).validUntil || (invoice as any).dueDate : (invoice as any).dueDate;
  const dueDateLabel = isQuotation ? 'اعتبار تا:' : 'سررسید:';

  const enableStamp =
    showStamp !== undefined ? showStamp : (invoice.showStamp ?? business.showStampByDefault ?? true);
  const enableSig =
    showSignature !== undefined
      ? showSignature
      : (invoice.showSignature ?? business.showSignatureByDefault ?? true);

  // ==========================================
  // 1. HORIZONTAL — OFFICIAL SAMPLE (افقی عریض)
  // ==========================================
  if (isHorizontal) {
    return (
      <div
        id={id}
        className={`bg-white text-slate-950 text-xs w-[1040px] p-6 border-2 border-slate-900 mx-auto ${className}`}
        style={{ letterSpacing: 0, fontFamily: "'Morabba', 'Rubik', 'Vazirmatn', Tahoma, sans-serif" }}
        dir="rtl"
      >
        {/* بسمه تعالی */}
        <div className="text-center pb-2">
          <span className="text-xs font-bold text-slate-800 inline-block">بسمه تعالی</span>
        </div>

        {/* سربرگ سه ستونه استاندارد */}
        <div className="border-b-2 border-slate-900 pb-3 mb-3 grid grid-cols-12 items-center gap-3">
          {/* راست: نام فروشگاه و لوگو */}
          <div className="col-span-4 text-right space-y-0.5">
            {business.logoUrl && (
              <img src={business.logoUrl} alt={business.name} className="h-9 object-contain mb-1" />
            )}
            <h1 className="text-base font-black text-slate-950 leading-snug">
              {business.legalName || business.name || 'نام فروشنده ثبت نشده'}
            </h1>
            {business.type && <p className="text-[10px] text-slate-600">{business.type}</p>}
            <p className="text-[10px] text-slate-600 font-mono">
              تلفن: {business.phone || '---'}
              {business.registrationNumber ? ` | شماره ثبت: ${business.registrationNumber}` : ''}
            </p>
          </div>

          {/* مرکز: عنوان کادردار رسمی */}
          <div className="col-span-4 text-center flex flex-col items-center justify-center">
            <div className="border-2 border-slate-900 px-6 py-1.5 bg-slate-100 inline-block">
              <h2 className="text-sm font-black text-slate-950 whitespace-nowrap">{docTitle}</h2>
            </div>
            <p className="text-[10px] text-slate-600 mt-1.5 whitespace-nowrap">{docSubtitle}</p>
          </div>

          {/* چپ: کادر شماره و تاریخ */}
          <div className="col-span-4 flex justify-end">
            <div className="text-right text-[10px] space-y-1 bg-slate-50 border border-slate-400 px-3 py-2 min-w-[210px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600">{numberLabel}</span>
                <strong className="text-slate-950 text-xs font-mono font-black" dir="ltr">
                  {invoice.number}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600">تاریخ صدور:</span>
                <strong className="text-slate-900 font-mono">{invoice.issueDate}</strong>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600">{dueDateLabel}</span>
                <strong className="text-slate-800 font-mono">{dueDateOrValid || 'نقدی'}</strong>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600">پیوست:</span>
                <span className="text-slate-700">ندارد</span>
              </div>
            </div>
          </div>
        </div>

        {/* مشخصات فروشنده و خریدار در دو ستون متقارن */}
        <div className="grid grid-cols-2 gap-3 mb-3 text-[10px]">
          <div className="border border-slate-900 p-2.5 bg-slate-50/70">
            <div className="font-black text-slate-950 text-xs mb-1.5 flex items-center justify-between border-b border-slate-300 pb-1">
              <span>مشخصات فروشنده (عرضه‌کننده)</span>
              <span className="text-[10px] font-normal text-slate-600 font-mono">تلفن: {business.phone || '---'}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-800">
              <div>
                <span className="text-slate-600">نام شخص / شرکت: </span>
                <strong className="text-slate-950">{business.legalName || business.name || '---'}</strong>
              </div>
              <div>
                <span className="text-slate-600">شماره اقتصادی: </span>
                <span className="font-mono font-bold">{business.economicCode || '---'}</span>
              </div>
              <div>
                <span className="text-slate-600">شناسه / کد ملی: </span>
                <span className="font-mono font-bold">{business.nationalId || '---'}</span>
              </div>
              <div>
                <span className="text-slate-600">کد پستی: </span>
                <span className="font-mono">{business.postalCode || '---'}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-600">نشانی کامل: </span>
                <span>{business.address || '---'}</span>
              </div>
            </div>
          </div>

          <div className="border border-slate-900 p-2.5 bg-white">
            <div className="font-black text-slate-950 text-xs mb-1.5 flex items-center justify-between border-b border-slate-300 pb-1">
              <span>مشخصات خریدار (مشتری)</span>
              <span className="text-[10px] font-normal text-slate-600 font-mono">
                تلفن: {invoice.customer?.phone || '---'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-800">
              <div>
                <span className="text-slate-600">نام خریدار: </span>
                <strong className="text-slate-950">
                  {invoice.customer?.name || 'مشتری آزاد'}
                  {invoice.customer?.companyName ? ` (${invoice.customer.companyName})` : ''}
                </strong>
              </div>
              <div>
                <span className="text-slate-600">شماره اقتصادی: </span>
                <span className="font-mono font-bold">{invoice.customer?.economicCode || '---'}</span>
              </div>
              <div>
                <span className="text-slate-600">کد / شناسه ملی: </span>
                <span className="font-mono font-bold">{invoice.customer?.nationalId || '---'}</span>
              </div>
              <div>
                <span className="text-slate-600">کد پستی: </span>
                <span className="font-mono">{invoice.customer?.postalCode || '---'}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-600">نشانی: </span>
                <span>{invoice.customer?.address || '---'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* جدول عریض اقلام کالا و خدمات */}
        <div className="border border-slate-900 mb-3 overflow-hidden">
          <table className="w-full text-right text-[10px] border-collapse">
            <thead className="bg-slate-200 text-slate-950 font-black border-b border-slate-900">
              <tr className="divide-x divide-x-reverse divide-slate-400">
                <th className="py-2 px-1.5 text-center w-10">ردیف</th>
                <th className="py-2 px-2 text-center w-20">کد کالا</th>
                <th className="py-2 px-2.5">شرح کالا یا خدمات</th>
                <th className="py-2 px-2 text-center w-14">تعداد</th>
                <th className="py-2 px-2 text-center w-16">واحد</th>
                <th className="py-2 px-2 text-left w-28">مبلغ واحد (ریال)</th>
                <th className="py-2 px-2 text-left w-28">مبلغ کل (ریال)</th>
                <th className="py-2 px-2 text-left w-24">تخفیف (ریال)</th>
                <th className="py-2 px-2.5 text-left w-32">مبلغ نهایی (ریال)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {invoice.items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-4 text-center text-slate-400">
                    هیچ قلمی در این سند ثبت نشده است
                  </td>
                </tr>
              ) : (
                invoice.items.map((item, idx) => (
                  <tr key={item.id || idx} className="divide-x divide-x-reverse divide-slate-200">
                    <td className="py-1.5 px-1.5 text-center font-mono text-slate-700">
                      {formatPersianNumber(idx + 1)}
                    </td>
                    <td className="py-1.5 px-2 text-center font-mono text-slate-500 text-[9px]">
                      {item.productId ? item.productId.slice(0, 8) : item.id ? item.id.slice(0, 8) : '---'}
                    </td>
                    <td className="py-1.5 px-2.5 font-bold text-slate-900">
                      {item.title}
                      {item.description && (
                        <span className="block text-[9px] font-normal text-slate-500 mt-0.5">
                          {item.description}
                        </span>
                      )}
                    </td>
                    <td className="py-1.5 px-2 text-center font-mono">{formatPersianNumber(item.quantity)}</td>
                    <td className="py-1.5 px-2 text-center text-slate-700">{item.unit || 'عدد'}</td>
                    <td className="py-1.5 px-2 text-left font-mono">{formatCurrency(item.unitPrice, '')}</td>
                    <td className="py-1.5 px-2 text-left font-mono">
                      {formatCurrency(item.unitPrice * item.quantity, '')}
                    </td>
                    <td className="py-1.5 px-2 text-left font-mono text-slate-600">
                      {item.discount ? formatCurrency(item.discount, '') : '۰'}
                    </td>
                    <td className="py-1.5 px-2.5 text-left font-mono font-bold text-slate-950">
                      {formatCurrency(item.total, '')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* جدول تسویه و محاسبات حسابداری */}
        <div className="border border-slate-900 mb-3 text-[11px]">
          <div className="grid grid-cols-12 divide-x divide-x-reverse divide-slate-400 bg-slate-50">
            <div className="col-span-7 p-2.5 space-y-1.5 text-[10px]">
              <div className="flex items-center gap-1.5 text-slate-800">
                <span className="font-bold text-slate-950">نحوه تسویه:</span>
                <span>{(invoice as any).paymentTerms || business.defaultPaymentTerms || 'نقدی'}</span>
              </div>
              <PaymentInvoiceBlock invoice={invoice} business={business} layout="formal" />
              {invoice.notes && (
                <p className="text-slate-700 text-[9px] border-t border-slate-200 pt-1">
                  <strong className="text-slate-900">توضیحات: </strong>
                  {invoice.notes}
                </p>
              )}
            </div>

            <div className="col-span-5 p-2.5 space-y-1 text-xs flex flex-col justify-center">
              <div className="flex justify-between text-slate-700">
                <span>جمع کل اقلام (ریال):</span>
                <span className="font-mono font-bold">{formatCurrency(invoice.subtotal)}</span>
              </div>
              {invoice.discountTotal > 0 && (
                <div className="flex justify-between text-rose-700">
                  <span>مجموع تخفیفات:</span>
                  <span className="font-mono font-bold">- {formatCurrency(invoice.discountTotal)}</span>
                </div>
              )}
              {invoice.taxTotal > 0 && (
                <div className="flex justify-between text-slate-700">
                  <span>مالیات و عوارض ارزش افزوده:</span>
                  <span className="font-mono font-bold">{formatCurrency(invoice.taxTotal)}</span>
                </div>
              )}
              {(invoice as any).shippingFee > 0 && (
                <div className="flex justify-between text-slate-700">
                  <span>هزینه حمل و ارسال:</span>
                  <span className="font-mono font-bold">
                    {formatCurrency((invoice as any).shippingFee)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center text-sm font-black text-slate-950 pt-1.5 border-t-2 border-slate-900 bg-slate-200/70 px-2 py-1 mt-1">
                <span>مبلغ قابل پرداخت:</span>
                <span className="font-mono text-base">{formatCurrency(invoice.grandTotal)}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-200 border-t border-slate-900 px-3 py-1.5 flex items-center justify-between text-[11px] font-bold text-slate-900">
            <span>مبلغ نهایی قابل پرداخت به حروف:</span>
            <span className="text-slate-950 font-black">{numberToWordsPersian(invoice.grandTotal)}</span>
          </div>
        </div>

        {/* مهر و امضا */}
        <StampSignatureBlock
          business={business}
          showStamp={enableStamp}
          showSignature={enableSig}
          isQuotation={isQuotation}
        />

        {business.footerText && (
          <div className="text-center text-[9px] text-slate-600 pt-2 border-t border-slate-200 mt-2">
            {business.footerText}
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // 2. VERTICAL — OFFICIAL SAMPLE (عمودی استاندارد)
  // ==========================================
  return (
    <div
      id={id}
      className={`bg-white text-slate-950 text-xs w-[760px] p-6 border-2 border-slate-900 mx-auto ${className}`}
      style={{ letterSpacing: 0, fontFamily: "'Morabba', 'Rubik', 'Vazirmatn', Tahoma, sans-serif" }}
      dir="rtl"
    >
      {/* بسمه تعالی */}
      <div className="text-center pb-2">
        <span className="text-xs font-bold text-slate-800 inline-block">بسمه تعالی</span>
      </div>

      {/* سربرگ سه قسمتی استاندارد */}
      <div className="border-b-2 border-slate-900 pb-3 mb-3 grid grid-cols-12 items-center gap-2">
        {/* سمت راست: نام فروشگاه و لوگو */}
        <div className="col-span-4 text-right space-y-0.5">
          {business.logoUrl && (
            <img src={business.logoUrl} alt={business.name} className="h-9 object-contain mb-1" />
          )}
          <h1 className="text-base font-black text-slate-950 leading-snug">
            {business.legalName || business.name || 'نام فروشنده ثبت نشده'}
          </h1>
          {business.type && <p className="text-[10px] text-slate-600">{business.type}</p>}
          {business.registrationNumber && (
            <p className="text-[9px] text-slate-500 font-mono">شماره ثبت: {business.registrationNumber}</p>
          )}
        </div>

        {/* مرکز: عنوان کادردار رسمی */}
        <div className="col-span-4 text-center flex flex-col items-center justify-center">
          <div className="border-2 border-slate-900 px-5 py-1.5 bg-slate-100 inline-block">
            <h2 className="text-sm font-black text-slate-950 whitespace-nowrap">{docTitle}</h2>
          </div>
          <p className="text-[9px] text-slate-600 mt-1.5 whitespace-nowrap">{docSubtitle}</p>
        </div>

        {/* سمت چپ: شماره و تاریخ */}
        <div className="col-span-4 flex justify-end">
          <div className="text-right text-[10px] space-y-1 bg-slate-50 border border-slate-400 px-2.5 py-2 min-w-[185px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">{numberLabel}</span>
              <strong className="text-slate-950 text-xs font-mono font-black" dir="ltr">
                {invoice.number}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">تاریخ صدور:</span>
              <strong className="text-slate-900 font-mono">{invoice.issueDate}</strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">{dueDateLabel}</span>
              <strong className="text-slate-800 font-mono">{dueDateOrValid || 'نقدی'}</strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">پیوست:</span>
              <span className="text-slate-700">ندارد</span>
            </div>
          </div>
        </div>
      </div>

      {/* جدول مشخصات فروشنده و خریدار (کادر متقارن کلاسیک) */}
      <div className="border border-slate-900 mb-3 text-[10px]">
        {/* مشخصات فروشنده */}
        <div className="border-b border-slate-400 p-2.5 bg-slate-100/70">
          <div className="font-black text-slate-950 text-xs mb-1.5 flex items-center justify-between border-b border-slate-300 pb-1">
            <span>مشخصات فروشنده (عرضه‌کننده)</span>
            <span className="text-[10px] font-normal text-slate-600 font-mono">تلفن: {business.phone || '---'}</span>
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-1 text-slate-800">
            <div>
              <span className="text-slate-600">نام شخص / شرکت: </span>
              <strong>{business.legalName || business.name || '---'}</strong>
            </div>
            <div>
              <span className="text-slate-600">شماره اقتصادی: </span>
              <span className="font-mono font-bold">{business.economicCode || '---'}</span>
            </div>
            <div>
              <span className="text-slate-600">شناسه / کد ملی: </span>
              <span className="font-mono font-bold">{business.nationalId || '---'}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-600">نشانی کامل: </span>
              <span>{business.address || '---'}</span>
            </div>
            <div>
              <span className="text-slate-600">کد پستی: </span>
              <span className="font-mono">{business.postalCode || '---'}</span>
            </div>
          </div>
        </div>

        {/* مشخصات خریدار */}
        <div className="p-2.5 bg-white">
          <div className="font-black text-slate-950 text-xs mb-1.5 flex items-center justify-between border-b border-slate-200 pb-1">
            <span>مشخصات خریدار (مشتری)</span>
            <span className="text-[10px] font-normal text-slate-600 font-mono">
              تلفن: {invoice.customer?.phone || '---'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-1 text-slate-800">
            <div>
              <span className="text-slate-600">نام خریدار: </span>
              <strong>
                {invoice.customer?.name || 'مشتری آزاد'}
                {invoice.customer?.companyName ? ` (${invoice.customer.companyName})` : ''}
              </strong>
            </div>
            <div>
              <span className="text-slate-600">شماره اقتصادی: </span>
              <span className="font-mono font-bold">{invoice.customer?.economicCode || '---'}</span>
            </div>
            <div>
              <span className="text-slate-600">کد / شناسه ملی: </span>
              <span className="font-mono font-bold">{invoice.customer?.nationalId || '---'}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-600">نشانی: </span>
              <span>{invoice.customer?.address || '---'}</span>
            </div>
            <div>
              <span className="text-slate-600">کد پستی: </span>
              <span className="font-mono">{invoice.customer?.postalCode || '---'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* جدول اقلام کالا و خدمات */}
      <div className="border border-slate-900 mb-3 overflow-hidden">
        <table className="w-full text-right text-[10px] border-collapse">
          <thead className="bg-slate-200 text-slate-950 font-black border-b border-slate-900">
            <tr className="divide-x divide-x-reverse divide-slate-400">
              <th className="py-2 px-1 text-center w-8">ردیف</th>
              <th className="py-2 px-1 text-center w-16">کد کالا</th>
              <th className="py-2 px-2">شرح کالا یا خدمات</th>
              <th className="py-2 px-1 text-center w-12">تعداد</th>
              <th className="py-2 px-1 text-center w-12">واحد</th>
              <th className="py-2 px-2 text-left">مبلغ واحد (ریال)</th>
              <th className="py-2 px-2 text-left">مبلغ کل (ریال)</th>
              <th className="py-2 px-2 text-left">تخفیف (ریال)</th>
              <th className="py-2 px-2 text-left">مبلغ نهایی (ریال)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300">
            {invoice.items.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-4 text-center text-slate-400">
                  هیچ قلمی در این سند ثبت نشده است
                </td>
              </tr>
            ) : (
              invoice.items.map((item, idx) => (
                <tr key={item.id || idx} className="divide-x divide-x-reverse divide-slate-200">
                  <td className="py-1.5 px-1 text-center font-mono text-slate-700">
                    {formatPersianNumber(idx + 1)}
                  </td>
                  <td className="py-1.5 px-1 text-center font-mono text-slate-500 text-[9px]">
                    {item.productId ? item.productId.slice(0, 6) : item.id ? item.id.slice(0, 6) : '---'}
                  </td>
                  <td className="py-1.5 px-2 font-bold text-slate-900">
                    {item.title}
                    {item.description && (
                      <span className="block text-[9px] font-normal text-slate-500 mt-0.5">
                        {item.description}
                      </span>
                    )}
                  </td>
                  <td className="py-1.5 px-1 text-center font-mono">{formatPersianNumber(item.quantity)}</td>
                  <td className="py-1.5 px-1 text-center text-slate-600">{item.unit || 'عدد'}</td>
                  <td className="py-1.5 px-2 text-left font-mono">{formatCurrency(item.unitPrice, '')}</td>
                  <td className="py-1.5 px-2 text-left font-mono">
                    {formatCurrency(item.unitPrice * item.quantity, '')}
                  </td>
                  <td className="py-1.5 px-2 text-left font-mono text-slate-600">
                    {item.discount ? formatCurrency(item.discount, '') : '۰'}
                  </td>
                  <td className="py-1.5 px-2 text-left font-mono font-bold text-slate-950">
                    {formatCurrency(item.total, '')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* جدول تسویه و محاسبات حسابداری */}
      <div className="border border-slate-900 mb-3 text-[11px]">
        <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-400 bg-slate-50">
          {/* اطلاعات پرداخت */}
          <div className="p-2.5 space-y-1.5 text-[10px]">
            <div className="flex items-center gap-1.5 text-slate-700">
              <span className="font-bold text-slate-900">نحوه تسویه:</span>
              <span>{(invoice as any).paymentTerms || business.defaultPaymentTerms || 'نقدی'}</span>
            </div>
            <PaymentInvoiceBlock invoice={invoice} business={business} layout="formal" />
            {invoice.notes && (
              <p className="text-slate-600 text-[9px] border-t border-slate-200 pt-1">
                <strong className="text-slate-800">توضیحات: </strong>
                {invoice.notes}
              </p>
            )}
          </div>

          {/* جمع‌بندی مالی */}
          <div className="p-2.5 space-y-1 text-xs">
            <div className="flex justify-between text-slate-700">
              <span>جمع کل اقلام (ریال):</span>
              <span className="font-mono font-bold">{formatCurrency(invoice.subtotal)}</span>
            </div>
            {invoice.discountTotal > 0 && (
              <div className="flex justify-between text-rose-700">
                <span>مجموع تخفیفات:</span>
                <span className="font-mono font-bold">- {formatCurrency(invoice.discountTotal)}</span>
              </div>
            )}
            {invoice.taxTotal > 0 && (
              <div className="flex justify-between text-slate-700">
                <span>مالیات و عوارض ارزش افزوده:</span>
                <span className="font-mono font-bold">{formatCurrency(invoice.taxTotal)}</span>
              </div>
            )}
            {(invoice as any).shippingFee > 0 && (
              <div className="flex justify-between text-slate-700">
                <span>هزینه حمل و ارسال:</span>
                <span className="font-mono font-bold">
                  {formatCurrency((invoice as any).shippingFee)}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center text-sm font-black text-slate-950 pt-1.5 border-t-2 border-slate-900 bg-slate-200/70 px-2 py-1 mt-1">
              <span>مبلغ قابل پرداخت:</span>
              <span className="font-mono text-base">{formatCurrency(invoice.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* سطر پیوسته مبلغ به حروف */}
        <div className="bg-slate-200/80 border-t border-slate-900 px-3 py-1.5 flex items-center justify-between text-[11px] font-bold text-slate-900">
          <span>مبلغ نهایی قابل پرداخت به حروف:</span>
          <span className="text-slate-950 font-black">{numberToWordsPersian(invoice.grandTotal)}</span>
        </div>
      </div>

      {/* کادر مهر و امضای متقارن رسمی */}
      <StampSignatureBlock
        business={business}
        showStamp={enableStamp}
        showSignature={enableSig}
        isQuotation={isQuotation}
      />

      {/* پاورقی قانونی */}
      {business.footerText && (
        <div className="text-center text-[9px] text-slate-500 pt-2 border-t border-slate-200 mt-2">
          {business.footerText}
        </div>
      )}
    </div>
  );
};
