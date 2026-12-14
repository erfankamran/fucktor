import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PrintableInvoice } from '../components/invoice/PrintableInvoice';
import { PaymentModal } from '../components/invoice/PaymentModal';
import { TemplatePickerModal } from '../components/invoice/TemplatePickerModal';
import { StatusBadge } from '../components/common/StatusBadge';
import { Modal } from '../components/common/Modal';
import { generateInvoicePDF, sharePdfFile } from '../utils/pdfGenerator';
import { InvoiceTemplateType, TemplateOrientation } from '../types';
import { formatCardNumber, formatIban } from '../data/iranianBanks';
import {
  ArrowRight,
  Printer,
  Share2,
  CreditCard,
  Send,
  Copy,
  Trash2,
  CheckCircle2,
  Clock,
  Eye,
  ExternalLink,
  Download,
  AlertCircle,
  FileCheck,
  Edit2,
  SlidersHorizontal,
  Stamp,
  PenTool,
  Loader2,
} from 'lucide-react';

export const InvoiceDetailPage: React.FC = () => {
  const {
    currentInvoiceId,
    invoices,
    business,
    navigate,
    sendInvoice,
    duplicateInvoice,
    deleteInvoice,
    startEditInvoice,
    showToast,
  } = useApp();

  const invoice = invoices.find((i) => i.id === currentInvoiceId) || invoices[0];

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Local template & stamp/signature overrides for preview/print
  const [selectedTemplate, setSelectedTemplate] = useState<InvoiceTemplateType>(
    invoice?.template || 'vertical-modern'
  );
  const [selectedOrientation, setSelectedOrientation] = useState<TemplateOrientation>(
    invoice?.template?.startsWith('horizontal-') ? 'horizontal' : 'vertical'
  );
  const [showStamp, setShowStamp] = useState<boolean>(
    invoice?.showStamp ?? business.showStampByDefault ?? true
  );
  const [showSignature, setShowSignature] = useState<boolean>(
    invoice?.showSignature ?? business.showSignatureByDefault ?? true
  );

  if (!invoice) {
    return (
      <div className="text-center py-20">
        <h2 className="text-lg font-bold text-slate-800">فاکتور یافت نشد</h2>
        <button
          onClick={() => navigate('invoices')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
        >
          بازگشت به لیست فاکتورها
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPdf(true);
    showToast('در حال آماده‌سازی PDF...', 'لطفاً چند لحظه شکیبا باشید.', 'info');
    try {
      const res = await generateInvoicePDF({
        elementId: 'printable-invoice',
        documentNumber: invoice.number,
        documentType: 'invoice',
        orientation: selectedOrientation,
        showStamp,
        showSignature,
      });

      if (res.success) {
        showToast('دانلود انجام شد', `فایل ${res.fileName} با موفقیت ذخیره گردید.`);
      } else {
        showToast('خطا در ایجاد PDF', res.error || 'لطفاً دوباره تلاش کنید.', 'error');
      }
    } catch (e: any) {
      showToast('خطا', e?.message || 'مشکلی رخ داد', 'error');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleCopyPublicLink = () => {
    const url = `${window.location.origin}/#public-invoice?id=${invoice.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    showToast('لینک عمومی کپی شد', 'لینک برای پرداخت و رویت مشتری در کلیپ‌بورد ذخیره شد.');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Action Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('invoices')}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            title="بازگشت"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
                {invoice.number}
              </h1>
              <StatusBadge status={invoice.status} size="md" />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              خریدار: {invoice.customer?.name} • تاریخ صدور: {invoice.issueDate}
            </p>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Template & Options Button */}
          <button
            onClick={() => setIsTemplateModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs transition-all active:scale-95"
            title="انتخاب از ۱۰ قالب عمودی و افقی و تنظیم مهر و امضا"
          >
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <span>تغییر قالب و مهر</span>
          </button>

          {/* Download PDF */}
          <button
            onClick={handleDownloadPDF}
            disabled={isGeneratingPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-md shadow-blue-600/20 transition-all active:scale-95"
            title="دریافت مستقیم فایل PDF با ابعاد A4 و فونت خوانا"
          >
            {isGeneratingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>دانلود PDF</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs transition-all active:scale-95"
            title="چاپ فوری"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ</span>
          </button>

          {/* Edit Invoice Button */}
          <button
            onClick={() => startEditInvoice(invoice.id)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs transition-all active:scale-95"
            title="ویرایش اقلام، قیمت‌ها یا مشخصات فاکتور"
          >
            <Edit2 className="w-4 h-4 text-slate-500" />
            <span>ویرایش</span>
          </button>

          <button
            onClick={() => setIsShareModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4" />
            <span>اشتراک‌گذاری</span>
          </button>

          {invoice.status !== 'paid' && (
            <button
              onClick={() => setIsPaymentModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/25 transition-all active:scale-95"
            >
              <CreditCard className="w-4 h-4" />
              <span>ثبت دریافت وجه</span>
            </button>
          )}

          {invoice.status === 'draft' && (
            <button
              onClick={() => sendInvoice(invoice.id)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-600/20 transition-all active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span>تغییر به ارسال شده</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid: Invoice Preview on right/center + Timeline & Actions on left */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Invoice Document Preview (Takes 8 cols) */}
        <div className="lg:col-span-8 bg-slate-100/70 p-3 sm:p-6 rounded-2xl border border-slate-200 shadow-inner overflow-x-auto">
          <div className="flex justify-center">
            <PrintableInvoice
              id="printable-invoice"
              invoice={invoice}
              business={business}
              template={selectedTemplate}
              orientation={selectedOrientation}
              showStamp={showStamp}
              showSignature={showSignature}
            />
          </div>
        </div>

        {/* Sidebar: Status Timeline & Activities (Takes 4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Quick Actions Card */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
            <span className="text-xs font-bold text-slate-800 block mb-2">عملیات سریع:</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => duplicateInvoice(invoice.id)}
                className="flex items-center justify-center gap-1.5 p-2 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/70 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>کپی فاکتور</span>
              </button>

              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="flex items-center justify-center gap-1.5 p-2 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/70 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف فاکتور</span>
              </button>
            </div>
          </div>

          {/* Status Progression Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              مسیر گردش فاکتور
            </h3>

            <div className="space-y-3">
              {[
                { title: 'صدور فاکتور', done: true, time: invoice.issueDate },
                {
                  title: 'ارسال برای مشتری',
                  done: invoice.status !== 'draft',
                  time: invoice.status !== 'draft' ? invoice.issueDate : 'در انتظار ارسال',
                },
                {
                  title: 'مشاهده توسط مشتری',
                  done: invoice.status === 'viewed' || invoice.status === 'paid',
                  time:
                    invoice.status === 'viewed' || invoice.status === 'paid'
                      ? 'مشاهده شد'
                      : 'هنوز رویت نشده',
                },
                {
                  title: 'تسویه نهایی',
                  done: invoice.status === 'paid',
                  time: invoice.status === 'paid' ? 'تسویه کامل' : `سررسید: ${invoice.dueDate}`,
                },
              ].map((step, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5 ${
                      step.done
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {step.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className={`text-xs font-bold ${step.done ? 'text-slate-800' : 'text-slate-400'}`}>
                      {step.title}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{step.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Banking Summary */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800">اطلاعات واریز بانکی</h3>
              {invoice.showPaymentInfo === false ? (
                <span className="text-[10px] bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
                  عدم نمایش در چاپ
                </span>
              ) : (
                <span className="text-[10px] bg-blue-50 text-blue-600 font-semibold px-2 py-0.5 rounded-full">
                  {invoice.paymentSnapshot?.type === 'bank_card' ? 'کارت بانکی' : 'حساب بانکی'}
                </span>
              )}
            </div>

            {invoice.paymentSnapshot ? (
              <div className="text-xs space-y-2 text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex justify-between items-center pb-1.5 border-b border-slate-200/60">
                  <span className="font-bold text-slate-800">{invoice.paymentSnapshot.title}</span>
                  <span className="text-blue-700 font-bold">{invoice.paymentSnapshot.bankName}</span>
                </div>
                {invoice.paymentSnapshot.accountHolderName && (
                  <p><strong>به نام:</strong> {invoice.paymentSnapshot.accountHolderName}</p>
                )}
                {invoice.paymentSnapshot.cardNumber && (
                  <p>
                    <strong>شماره کارت:</strong>{' '}
                    <span className="font-mono font-bold text-slate-900 tracking-wider text-[11px]" dir="ltr">
                      {formatCardNumber(invoice.paymentSnapshot.cardNumber)}
                    </span>
                  </p>
                )}
                {invoice.paymentSnapshot.iban && (
                  <p>
                    <strong>شماره شبا:</strong>{' '}
                    <span className="font-mono font-bold text-slate-900 text-[11px]" dir="ltr">
                      {formatIban(invoice.paymentSnapshot.iban)}
                    </span>
                  </p>
                )}
                {invoice.paymentSnapshot.accountNumber && (
                  <p>
                    <strong>شماره حساب:</strong>{' '}
                    <span className="font-mono text-slate-800" dir="ltr">
                      {invoice.paymentSnapshot.accountNumber}
                    </span>
                  </p>
                )}
              </div>
            ) : (
              <div className="text-xs space-y-1.5 text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p><strong>بانک:</strong> {business.bankName || 'ملت'}</p>
                {business.shabaNumber && (
                  <p><strong>شماره شبا:</strong> <span className="font-mono text-[11px]" dir="ltr">{formatIban(business.shabaNumber)}</span></p>
                )}
                {business.cardNumber && (
                  <p><strong>شماره کارت:</strong> <span className="font-mono text-[11px]" dir="ltr">{formatCardNumber(business.cardNumber)}</span></p>
                )}
                <p><strong>به نام:</strong> {business.accountHolder || business.ownerName || business.name}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        invoice={invoice}
      />

      {/* Template & Options Picker Modal */}
      <TemplatePickerModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        currentTemplate={selectedTemplate}
        currentOrientation={selectedOrientation}
        showStamp={showStamp}
        showSignature={showSignature}
        onSelect={(opts) => {
          setSelectedTemplate(opts.template);
          setSelectedOrientation(opts.orientation);
          setShowStamp(opts.showStamp);
          setShowSignature(opts.showSignature);
          showToast('قالب تغییر یافت', 'پیش‌نمایش با قالب جدید به‌روزرسانی شد.');
        }}
      />

      {/* Share Modal */}
      <Modal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="اشتراک‌گذاری فاکتور"
        subtitle={`فاکتور شماره ${invoice.number}`}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              لینک اختصاصی رویت و پرداخت مشتری
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={`${window.location.origin}/#public-invoice?id=${invoice.id}`}
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-600 outline-none"
                dir="ltr"
              />
              <button
                onClick={handleCopyPublicLink}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shrink-0 hover:bg-blue-700 active:scale-95 transition-all"
              >
                {copiedLink ? 'کپی شد!' : 'کپی لینک'}
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
            <span className="text-xs text-slate-500">ارسال مستقیم فایل PDF:</span>
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>دانلود فایل PDF</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="حذف فاکتور"
        subtitle="تایید حذف فاکتور از سیستم"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            آیا از حذف این فاکتور اطمینان دارید؟ این عملیات قابل بازگشت نخواهد بود.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={() => {
                deleteInvoice(invoice.id);
                setIsDeleteModalOpen(false);
                navigate('invoices');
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
