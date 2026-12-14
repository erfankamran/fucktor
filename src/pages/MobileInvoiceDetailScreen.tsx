import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ScaledInvoicePreview } from '../components/invoice/ScaledInvoicePreview';
import { SharePdfModal } from '../components/mobile/SharePdfModal';
import { TemplatePickerModal } from '../components/invoice/TemplatePickerModal';
import { ConfirmDeleteSheet } from '../components/common/ConfirmDeleteSheet';
import { InvoiceTemplateType, TemplateOrientation } from '../types';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import { normalizeTemplateId } from '../data/templateRegistry';
import {
  ChevronRight,
  Share2,
  Download,
  Copy,
  Trash2,
  CheckCircle2,
  ArrowRightLeft,
  SlidersHorizontal,
  Stamp,
  PenTool,
  Loader2,
  Edit2,
} from 'lucide-react';

export const MobileInvoiceDetailScreen: React.FC = () => {
  const {
    invoices,
    quotations,
    selectedInvoiceId,
    business,
    navigate,
    startEditInvoice,
    updateInvoice,
    updateQuotation,
    deleteInvoice,
    deleteQuotation,
    duplicateInvoice,
    convertQuotationToInvoice,
    showToast,
  } = useApp();

  const invMatch = invoices.find((i) => i.id === selectedInvoiceId);
  const quoMatch = quotations.find((q) => q.id === selectedInvoiceId);
  const invoice: any = invMatch || quoMatch;

  const isQuotation = Boolean(
    quoMatch ||
      invoice?.documentType === 'quotation' ||
      invoice?.number?.startsWith('QOT') ||
      invoice?.number?.startsWith('PRE')
  );

  const initialOrientation: TemplateOrientation =
    (invoice?.orientation as TemplateOrientation) ||
    (invoice?.template?.startsWith('horizontal-') ? 'horizontal' : 'vertical');

  const [activeTemplate, setActiveTemplate] = useState<InvoiceTemplateType>(
    normalizeTemplateId(invoice?.template)
  );
  const [activeOrientation, setActiveOrientation] = useState<TemplateOrientation>(initialOrientation);
  const [showStamp, setShowStamp] = useState<boolean>(
    invoice?.showStamp !== undefined ? invoice.showStamp : (business.showStampByDefault ?? true)
  );
  const [showSignature, setShowSignature] = useState<boolean>(
    invoice?.showSignature !== undefined
      ? invoice.showSignature
      : (business.showSignatureByDefault ?? true)
  );

  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  if (!invoice) {
    return (
      <div className="flex-1 p-6 text-center space-y-3">
        <p className="text-xs text-slate-500">سند مورد نظر یافت نشد</p>
        <button
          onClick={() => navigate('invoices')}
          className="text-xs font-bold text-slate-900 hover:underline"
        >
          بازگشت به فهرست فاکتورها
        </button>
      </div>
    );
  }

  const docTitle = isQuotation ? 'فاکتور پیش‌فروش' : 'فاکتور فروش';

  const handleDownloadDirectPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const result = await generateInvoicePDF({
        elementId: 'printable-invoice',
        documentNumber: invoice.number,
        documentType: isQuotation ? 'quotation' : 'invoice',
        orientation: activeOrientation,
        showStamp,
        showSignature,
      });

      if (result.success) {
        showToast('دانلود PDF تکمیل شد', `فایل ${result.fileName} با موفقیت بارگیری شد.`);
      } else {
        window.print();
      }
    } catch (e) {
      console.error(e);
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleMarkAsPaid = () => {
    updateInvoice(invoice.id, {
      status: 'paid',
      paidAmount: invoice.grandTotal,
    });
    showToast('وضعیت فاکتور تغییر کرد', 'فاکتور به عنوان پرداخت‌شده ثبت گردید.');
  };

  const handleDuplicate = () => {
    if (invMatch) {
      duplicateInvoice(invoice.id);
    }
    navigate('invoices');
  };

  const handleConfirmDelete = () => {
    if (quoMatch) {
      deleteQuotation(invoice.id);
    } else {
      deleteInvoice(invoice.id);
    }
    navigate('invoices');
  };

  const handleConvert = () => {
    const converted = convertQuotationToInvoice(invoice.id);
    if (converted) {
      navigate('invoice-detail', { invoiceId: converted.id });
    }
  };

  const persistTemplateUpdate = (opts: {
    template: InvoiceTemplateType;
    orientation: TemplateOrientation;
    showStamp: boolean;
    showSignature: boolean;
  }) => {
    setActiveTemplate(opts.template);
    setActiveOrientation(opts.orientation);
    setShowStamp(opts.showStamp);
    setShowSignature(opts.showSignature);
    if (quoMatch) {
      updateQuotation(invoice.id, opts);
    } else {
      updateInvoice(invoice.id, opts);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF8FF] min-h-full">
      {/* Top Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#ECE7F8] px-4 py-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => navigate('invoices')}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-colors shrink-0"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
            <div className="min-w-0">
              <h2 className="text-xs font-black font-mono text-slate-900 leading-tight truncate">
                {invoice.number}
              </h2>
              <span className="text-[10px] text-slate-500 block mt-0.5 truncate">
                {docTitle} · {invoice.customer?.name || 'مشتری'}
              </span>
            </div>
          </div>

          {/* Top Quick Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => startEditInvoice(invoice.id)}
              className="px-2.5 py-1.5 rounded-xl bg-[#F4F0FC] hover:bg-[#ECE6FE] active:scale-95 flex items-center gap-1 text-[#5342B8] text-[11px] font-bold transition-colors"
              title="ویرایش"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>ویرایش</span>
            </button>

            <button
              onClick={() => setIsTemplateModalOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-[#7261DF] text-white hover:bg-[#6250D0] active:scale-95 flex items-center gap-1 text-[11px] font-bold transition-colors"
              title="تغییر قالب"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>قالب</span>
            </button>
          </div>
        </div>
      </div>

      {/* Screen Body */}
      <div className="p-4 space-y-4">
        {/* Template & Stamp/Signature Bar */}
        <div className="bg-white p-3 rounded-2xl border border-[#ECE7F8] shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#6A608E] font-medium">قالب فعال:</span>
              <span className="font-black text-[#241D42]">
                {activeOrientation === 'horizontal' ? 'افقی (A4 عریض)' : 'عمودی (A4 استاندارد)'}
              </span>
            </div>
            <button
              onClick={() => setIsTemplateModalOpen(true)}
              className="text-xs font-bold text-[#5B49C6] hover:underline"
            >
              پیش‌نمایش و تغییر قالب
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#F4F0FC]">
            <button
              type="button"
              onClick={() => {
                const next = !showStamp;
                setShowStamp(next);
                persistTemplateUpdate({
                  template: activeTemplate,
                  orientation: activeOrientation,
                  showStamp: next,
                  showSignature,
                });
              }}
              className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                showStamp
                  ? 'bg-[#F5F2FF] border-[#7261DF] text-[#3F328F]'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <Stamp className="w-3.5 h-3.5" />
              <span>{showStamp ? 'مهر درج می‌شود ✓' : 'بدون مهر'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !showSignature;
                setShowSignature(next);
                persistTemplateUpdate({
                  template: activeTemplate,
                  orientation: activeOrientation,
                  showStamp,
                  showSignature: next,
                });
              }}
              className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                showSignature
                  ? 'bg-[#F5F2FF] border-[#7261DF] text-[#3F328F]'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>{showSignature ? 'امضا درج می‌شود ✓' : 'بدون امضا'}</span>
            </button>
          </div>
        </div>

        {/* Live Scaled A4 Printable Preview Container (Zero text squishing!) */}
        <div className="bg-white rounded-2xl shadow-sm p-2 border border-slate-200/80">
          <ScaledInvoicePreview
            id="printable-invoice"
            invoice={invoice}
            business={business}
            template={activeTemplate}
            orientation={activeOrientation}
            showStamp={showStamp}
            showSignature={showSignature}
          />
        </div>

        {/* Document Management Operations */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
          <span className="text-[11px] font-bold text-slate-400 block">عملیات سند:</span>

          <div className="grid grid-cols-2 gap-2">
            {!isQuotation && invoice.status !== 'paid' && (
              <button
                onClick={handleMarkAsPaid}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 active:scale-95 text-xs font-bold transition-all col-span-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>ثبت به عنوان پرداخت شده</span>
              </button>
            )}

            {isQuotation && (
              <button
                onClick={handleConvert}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#7261DF] text-white hover:bg-[#6250D0] active:scale-95 text-xs font-bold transition-all col-span-2 shadow-sm"
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>تبدیل به فاکتور فروش رسمی</span>
              </button>
            )}

            <button
              onClick={() => startEditInvoice(invoice.id)}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F4F0FC] text-[#5342B8] hover:bg-[#ECE6FE] active:scale-95 text-xs font-bold border border-[#E2DCF2] transition-all"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>ویرایش اقلام و اطلاعات</span>
            </button>

            {!isQuotation ? (
              <button
                onClick={handleDuplicate}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-50 text-slate-700 hover:bg-slate-100 active:scale-95 text-xs font-semibold border border-slate-200 transition-all"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>کپی سند</span>
              </button>
            ) : (
              <button
                onClick={() => setIsDeleteOpen(true)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 text-xs font-semibold border border-rose-100 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف سند</span>
              </button>
            )}

            {!isQuotation && (
              <button
                onClick={() => setIsDeleteOpen(true)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 text-xs font-semibold border border-rose-100 transition-all col-span-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف دائم فاکتور</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#ECE7F8] p-3 shadow-[0_-4px_14px_rgba(91,73,198,0.06)] mt-auto">
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadDirectPdf}
            disabled={isGeneratingPdf}
            className="flex-1 py-3 px-4 rounded-2xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-95 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-75"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>در حال ساخت PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>ساخت و دانلود PDF</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsShareModalOpen(true)}
            className="py-3 px-4 rounded-2xl bg-[#F4F0FC] hover:bg-[#ECE6FE] active:scale-95 text-[#5342B8] font-bold text-xs transition-all flex items-center justify-center gap-1.5"
          >
            <Share2 className="w-4 h-4" />
            <span>اشتراک</span>
          </button>
        </div>
      </div>

      {/* Template Picker Modal (2 Templates with Live Preview) */}
      <TemplatePickerModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        currentTemplate={activeTemplate}
        currentOrientation={activeOrientation}
        showStamp={showStamp}
        showSignature={showSignature}
        business={business}
        sampleInvoice={invoice}
        onSelect={persistTemplateUpdate}
      />

      {/* Share / PDF Modal */}
      <SharePdfModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        invoice={invoice}
        business={business}
        targetElementId="printable-invoice"
      />

      {/* In-App Delete Confirmation */}
      <ConfirmDeleteSheet
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title={`حذف ${docTitle}`}
        description={`آیا از حذف ${docTitle} شماره «${invoice.number}» اطمینان دارید؟`}
      />
    </div>
  );
};
