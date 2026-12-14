import React, { useState } from 'react';
import { Invoice, BusinessProfile } from '../../types';
import { formatCurrency, formatPersianNumber } from '../../data/mockData';
import { BottomSheet } from './BottomSheet';
import { generateInvoicePDF, sharePdfFile } from '../../utils/pdfGenerator';
import {
  CheckCircle2,
  Download,
  Share2,
  Printer,
  Send,
  Copy,
  Check,
  MessageSquare,
  Loader2,
} from 'lucide-react';

interface SharePdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice;
  business: BusinessProfile;
  targetElementId?: string;
}

export const SharePdfModal: React.FC<SharePdfModalProps> = ({
  isOpen,
  onClose,
  invoice,
  business,
  targetElementId = 'printable-invoice',
}) => {
  const [copied, setCopied] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const isQuotation =
    invoice.documentType === 'quotation' ||
    String(invoice.number || '').startsWith('QOT') ||
    String(invoice.number || '').startsWith('PRE');
  const docTitle = isQuotation ? 'فاکتور پیش‌فروش' : 'فاکتور فروش';

  // Actual PDF generation and download
  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const isLandscape =
        invoice.orientation === 'horizontal' ||
        invoice.template?.startsWith('horizontal-');

      const result = await generateInvoicePDF({
        elementId: targetElementId,
        documentNumber: invoice.number,
        documentType: isQuotation ? 'quotation' : 'invoice',
        orientation: isLandscape ? 'horizontal' : 'vertical',
      });

      if (!result.success) {
        window.print();
      }
    } catch (e) {
      console.error('PDF generation error:', e);
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Native share with PDF file if possible, or link/text
  const handleShare = async () => {
    setIsGeneratingPdf(true);
    try {
      const isLandscape =
        invoice.orientation === 'horizontal' ||
        invoice.template?.startsWith('horizontal-');

      const result = await generateInvoicePDF({
        elementId: targetElementId,
        documentNumber: invoice.number,
        documentType: isQuotation ? 'quotation' : 'invoice',
        orientation: isLandscape ? 'horizontal' : 'vertical',
      });

      if (result.blob) {
        const shared = await sharePdfFile(
          result.blob,
          result.fileName,
          `${docTitle} ${invoice.number} - ${business.name}`,
          `سلام، ${docTitle} شماره ${invoice.number} به مبلغ ${formatCurrency(invoice.grandTotal)} تقدیم می‌گردد.`
        );
        if (shared) return;
      }

      // Fallback to text share
      const shareData = {
        title: `${docTitle} ${invoice.number} - ${business.name}`,
        text: `سلام، ${docTitle} شماره ${invoice.number} به مبلغ ${formatCurrency(
          invoice.grandTotal
        )} صادر گردید. با تشکر، ${business.name}`,
      };

      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        handleCopyText();
      }
    } catch (err) {
      handleCopyText();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleCopyText = () => {
    const text = `📄 ${docTitle} شماره: ${invoice.number}\n👤 خریدار: ${
      invoice.customer?.name || 'مشتری'
    }\n💰 مبلغ نهایی: ${formatCurrency(invoice.grandTotal)}\n📅 تاریخ: ${
      invoice.issueDate
    }\n💳 شماره کارت جهت واریز: ${business.cardNumber} (${business.bankName})\n${business.name}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const triggerExternalLink = (href: string, newTab = false) => {
    const link = document.createElement('a');
    link.href = href;
    if (newTab) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSendSMS = () => {
    const phone = String(invoice.customer?.phone || '').replace(/\D/g, '');
    const body = encodeURIComponent(
      `سلام، ${docTitle} شماره ${invoice.number} به مبلغ ${formatCurrency(
        invoice.grandTotal
      )} صادر شد. ${business.name}`
    );
    triggerExternalLink(`sms:${phone}?body=${body}`);
  };

  const handleSendWhatsApp = () => {
    let phone = String(invoice.customer?.phone || '').replace(/\D/g, '');
    if (phone.startsWith('0')) {
      phone = '98' + phone.substring(1);
    }
    const text = encodeURIComponent(
      `سلام احتراماً، ${docTitle} شماره ${invoice.number} به مبلغ ${formatCurrency(
        invoice.grandTotal
      )} صادر گردید.\nبا سپاس، ${business.name}`
    );
    triggerExternalLink(`https://wa.me/${phone}?text=${text}`, true);
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="فاکتور آماده است ✓"
      subtitle={`${docTitle} شماره ${invoice.number} با موفقیت آماده دریافت گردید`}
    >
      <div className="space-y-4 text-center">
        {/* Success Icon */}
        <div className="w-16 h-16 rounded-full bg-[#E4F7F0] text-[#1E8268] mx-auto flex items-center justify-center animate-bounce-short">
          <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
        </div>

        <div>
          <h4 className="text-base font-black text-[#241D42]">
            {docTitle} {invoice.number}
          </h4>
          <p className="text-xs text-[#6A608E] mt-0.5">
            مبلغ نهایی: <strong className="text-[#5342B8] font-mono text-sm">{formatCurrency(invoice.grandTotal)}</strong>
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          {/* Download Real PDF */}
          <button
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-95 text-white font-bold text-xs shadow-md shadow-[#7261DF]/20 transition-all disabled:opacity-70"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>در حال ساخت PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>دانلود مستقیم PDF</span>
              </>
            )}
          </button>

          {/* Native Share */}
          <button
            onClick={handleShare}
            disabled={isGeneratingPdf}
            className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-[#F4F0FC] hover:bg-[#ECE6FE] active:scale-95 text-[#5342B8] border border-[#DFD6F7] font-bold text-xs shadow-2xs transition-all disabled:opacity-70"
          >
            <Share2 className="w-4 h-4" />
            <span>اشتراک‌گذاری فایل</span>
          </button>
        </div>

        {/* Secondary Send Options */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
            <span className="font-bold">ارسال مستقیم به مشتری:</span>
            <button
              onClick={handlePrint}
              className="text-slate-600 hover:text-slate-900 flex items-center gap-1 font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>چاپ مرورگر</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleSendWhatsApp}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-800 text-xs font-semibold active:scale-95 transition-all"
            >
              <Send className="w-3.5 h-3.5 text-emerald-600" />
              <span>ارسال در واتساپ</span>
            </button>

            <button
              onClick={handleSendSMS}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold active:scale-95 transition-all"
            >
              <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
              <span>ارسال پیامک (SMS)</span>
            </button>
          </div>

          <button
            onClick={handleCopyText}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-dashed border-slate-200 hover:bg-slate-50 text-slate-600 text-xs active:scale-95 transition-all"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold">متن فاکتور کپی شد!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>کپی خلاصه مشخصات فاکتور</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 text-xs text-slate-400 hover:text-slate-700 font-medium transition-colors"
        >
          بستن پنجره
        </button>
      </div>
    </BottomSheet>
  );
};
