import React, { useState, useEffect } from 'react';
import { Check, X, SlidersHorizontal, Stamp, PenTool } from 'lucide-react';
import { BusinessProfile, Invoice, InvoiceTemplateType, Quotation, TemplateOrientation } from '../../types';
import { TemplatePreviewSelector } from './TemplatePreviewSelector';

interface TemplatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTemplate: InvoiceTemplateType;
  currentOrientation?: TemplateOrientation;
  showStamp: boolean;
  showSignature: boolean;
  business: BusinessProfile;
  sampleInvoice?: Invoice | Quotation;
  onSelect: (options: {
    template: InvoiceTemplateType;
    orientation: TemplateOrientation;
    showStamp: boolean;
    showSignature: boolean;
  }) => void;
}

export const TemplatePickerModal: React.FC<TemplatePickerModalProps> = ({
  isOpen,
  onClose,
  currentTemplate,
  currentOrientation,
  showStamp: initialShowStamp,
  showSignature: initialShowSignature,
  business,
  sampleInvoice,
  onSelect,
}) => {
  const isLandscape =
    currentOrientation === 'horizontal' ||
    currentTemplate.startsWith('horizontal-');

  const [selectedOrientation, setSelectedOrientation] = useState<TemplateOrientation>(
    isLandscape ? 'horizontal' : 'vertical'
  );
  const [selectedTemplate, setSelectedTemplate] = useState<InvoiceTemplateType>(
    isLandscape ? 'horizontal-classic' : 'vertical-classic'
  );
  const [showStamp, setShowStamp] = useState<boolean>(initialShowStamp);
  const [showSignature, setShowSignature] = useState<boolean>(initialShowSignature);

  useEffect(() => {
    if (isOpen) {
      const horiz = currentOrientation === 'horizontal' || currentTemplate.startsWith('horizontal-');
      setSelectedOrientation(horiz ? 'horizontal' : 'vertical');
      setSelectedTemplate(horiz ? 'horizontal-classic' : 'vertical-classic');
      setShowStamp(initialShowStamp);
      setShowSignature(initialShowSignature);
    }
  }, [isOpen, currentOrientation, currentTemplate, initialShowStamp, initialShowSignature]);

  if (!isOpen) return null;

  const handleApply = () => {
    onSelect({
      template: selectedTemplate,
      orientation: selectedOrientation,
      showStamp,
      showSignature,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        dir="rtl"
      >
        {/* Header */}
        <div className="p-4 border-b border-[#EDE8F8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#ECE6FE] text-[#5B49C6] flex items-center justify-center">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#241D42] text-sm">انتخاب قالب چاپی و تنظیمات سند</h3>
              <p className="text-[11px] text-[#6A608E]">پیش‌نمایش طراحی ۲ قالب رسمی عمودی و افقی</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F4F0FC] text-[#5B49C6] flex items-center justify-center hover:bg-[#EAE4FA] active:scale-95 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body with 2 Live Sample Preview Cards */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          <div>
            <span className="text-[11px] font-bold text-[#6A608E] block mb-2">
              جهت و ساختار قالب را انتخاب کنید:
            </span>
            <TemplatePreviewSelector
              selectedOrientation={selectedOrientation}
              onSelectOrientation={(orientation, template) => {
                setSelectedOrientation(orientation);
                setSelectedTemplate(template);
              }}
              business={business}
              sampleInvoice={sampleInvoice}
            />
          </div>

          {/* Stamp & Signature Controls */}
          <div className="pt-3 border-t border-[#EDE8F8] space-y-2">
            <span className="text-[11px] font-bold text-[#6A608E] block">
              تنظیمات درج مهر و امضا روی این سند:
            </span>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowStamp(!showStamp)}
                className={`p-3 rounded-xl border flex items-center justify-between text-xs font-bold transition-all ${
                  showStamp
                    ? 'border-[#7261DF] bg-[#F5F2FF] text-[#3F328F]'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Stamp className="w-4 h-4" />
                  <span>درج مهر فروشگاه</span>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    showStamp ? 'bg-[#7261DF] border-[#7261DF] text-white' : 'border-slate-300 bg-white'
                  }`}
                >
                  {showStamp && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShowSignature(!showSignature)}
                className={`p-3 rounded-xl border flex items-center justify-between text-xs font-bold transition-all ${
                  showSignature
                    ? 'border-[#7261DF] bg-[#F5F2FF] text-[#3F328F]'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                <div className="flex items-center gap-2">
                  <PenTool className="w-4 h-4" />
                  <span>درج امضای رسمی</span>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    showSignature ? 'bg-[#7261DF] border-[#7261DF] text-white' : 'border-slate-300 bg-white'
                  }`}
                >
                  {showSignature && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#EDE8F8] bg-[#FAF8FF] flex items-center gap-3">
          <button
            onClick={handleApply}
            className="flex-1 py-3 px-4 rounded-xl bg-[#7261DF] text-white font-bold text-xs shadow-sm active:scale-[0.98] transition-transform hover:bg-[#6250D0]"
          >
            اعمال قالب روی سند
          </button>
          <button
            onClick={onClose}
            className="py-3 px-4 rounded-xl bg-white border border-[#E2DCF2] text-[#5B5086] font-bold text-xs hover:bg-[#F4F0FC] transition-colors"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
};
