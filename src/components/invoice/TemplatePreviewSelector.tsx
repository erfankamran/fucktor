import React from 'react';
import { Check } from 'lucide-react';
import { BusinessProfile, Invoice, InvoiceTemplateType, Quotation, TemplateOrientation } from '../../types';
import { PrintableInvoice } from './PrintableInvoice';

interface TemplatePreviewSelectorProps {
  selectedOrientation: TemplateOrientation;
  onSelectOrientation: (orientation: TemplateOrientation, template: InvoiceTemplateType) => void;
  business: BusinessProfile;
  sampleInvoice?: Invoice | Quotation;
}

const FALLBACK_SAMPLE_INVOICE: Invoice = {
  id: 'sample-preview',
  documentType: 'invoice',
  number: 'INV-1057',
  customerId: 'sample-cust',
  customer: {
    id: 'sample-cust',
    name: 'شرکت نمونه آریا',
    type: 'business',
    phone: '۰۲۱-۸۸۹۹۰۰۱۱',
    nationalId: '۱۰۱۰۴۵۶۷۸۹۰',
    economicCode: '۴۱۱۳۹۰۸۲۳۴۵۱',
    address: 'تهران، خیابان بهشتی، پلاک ۱۸',
    postalCode: '۱۵۸۷۶۴۳۲۱۰',
    createdAt: '۱۴۰۴/۰۱/۲۵',
  },
  issueDate: '۱۴۰۴/۰۱/۲۵',
  dueDate: '۱۴۰۴/۰۲/۲۵',
  currency: 'ریال',
  items: [
    {
      id: 's-1',
      productId: 'PRD-101',
      title: 'لپ‌تاپ مهندسی لنوو',
      quantity: 1,
      unit: 'دستگاه',
      unitPrice: 12000000,
      discount: 0,
      discountType: 'fixed',
      taxRate: 10,
      total: 13200000,
    },
    {
      id: 's-2',
      productId: 'SRV-204',
      title: 'نصب و پیکربندی شبکه',
      quantity: 2,
      unit: 'ساعت',
      unitPrice: 1000000,
      discount: 0,
      discountType: 'fixed',
      taxRate: 10,
      total: 2200000,
    },
  ],
  subtotal: 14000000,
  discountTotal: 0,
  taxTotal: 1400000,
  shippingFee: 0,
  grandTotal: 15400000,
  paidAmount: 0,
  status: 'draft',
  paymentTerms: 'نقدی / کارت به کارت',
  template: 'vertical-classic',
  orientation: 'vertical',
  showStamp: true,
  showSignature: true,
  accentColor: '#0f172a',
  timeline: [],
  createdAt: '۱۴۰۴/۰۱/۲۵',
  updatedAt: '۱۴۰۴/۰۱/۲۵',
};

export const TemplatePreviewSelector: React.FC<TemplatePreviewSelectorProps> = ({
  selectedOrientation,
  onSelectOrientation,
  business,
  sampleInvoice,
}) => {
  const previewDoc =
    sampleInvoice && sampleInvoice.items && sampleInvoice.items.length > 0
      ? sampleInvoice
      : FALLBACK_SAMPLE_INVOICE;

  const options: Array<{
    orientation: TemplateOrientation;
    template: InvoiceTemplateType;
    title: string;
    subtitle: string;
    aspectLabel: string;
    nativeWidth: number;
    thumbScale: number;
    thumbHeight: number;
  }> = [
    {
      orientation: 'vertical',
      template: 'vertical-classic',
      title: 'قالب عمودی',
      subtitle: 'صفحه A4 ایستاده (استاندارد)',
      aspectLabel: 'عمودی · پرتره',
      nativeWidth: 760,
      thumbScale: 0.21,
      thumbHeight: 158,
    },
    {
      orientation: 'horizontal',
      template: 'horizontal-classic',
      title: 'قالب افقی',
      subtitle: 'صفحه A4 خوابیده (عریض)',
      aspectLabel: 'افقی · عریض',
      nativeWidth: 1040,
      thumbScale: 0.155,
      thumbHeight: 158,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3" dir="rtl">
      {options.map((opt) => {
        const isSelected = selectedOrientation === opt.orientation;

        return (
          <button
            key={opt.orientation}
            type="button"
            onClick={() => onSelectOrientation(opt.orientation, opt.template)}
            className={`group rounded-2xl border-2 p-2.5 text-right transition-all flex flex-col gap-2.5 relative ${
              isSelected
                ? 'border-[#7261DF] bg-[#F5F2FF] shadow-sm'
                : 'border-[#E6E0F5] bg-white hover:border-[#C9BDEF]'
            }`}
          >
            {/* Visual Miniature Live Sample Design Preview */}
            <div
              className="w-full rounded-xl bg-[#FAF8FF] border border-[#ECE7F8] overflow-hidden relative flex items-start justify-center p-2"
              style={{ height: `${opt.thumbHeight}px` }}
            >
              <div
                className="pointer-events-none select-none shadow-xs bg-white origin-top"
                style={{
                  width: `${opt.nativeWidth}px`,
                  transform: `scale(${opt.thumbScale})`,
                  transformOrigin: 'top center',
                  flexShrink: 0,
                }}
              >
                <PrintableInvoice
                  id={`thumb-${opt.orientation}`}
                  invoice={previewDoc}
                  business={business}
                  template={opt.template}
                  orientation={opt.orientation}
                  showStamp={true}
                  showSignature={true}
                />
              </div>

              {/* Selected Check Mark */}
              <div
                className={`absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                  isSelected
                    ? 'bg-[#7261DF] border-[#7261DF] text-white shadow-xs'
                    : 'bg-white/90 border-slate-300 text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            </div>

            {/* Label Info */}
            <div className="px-0.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-black text-slate-900">{opt.title}</span>
                <span className="text-[10px] font-medium text-slate-500">{opt.aspectLabel}</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">{opt.subtitle}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
