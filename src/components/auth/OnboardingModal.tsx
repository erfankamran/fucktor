import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { Building2, Phone, CreditCard, Palette, Check, ArrowLeft, ArrowRight } from 'lucide-react';
import { InvoiceTemplateType } from '../../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { business, completeOnboarding } = useApp();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: business.name || 'فروشگاه تکنولوژی پارس',
    type: business.type || 'فروشگاه و خدمات فناوری',
    currency: business.currency || 'ریال',
    defaultTaxRate: business.defaultTaxRate ?? 10,
    phone: business.phone || '۰۲۱-۱۲۳۴۵۶۷۸',
    email: business.email || 'info@pars-tech.ir',
    address: business.address || 'تهران، خیابان ولیعصر، برج سپهر، پلاک ۱۲۳',
    bankName: business.bankName || 'بانک سامان',
    cardNumber: business.cardNumber || '۶۲۱۹-۸۶۱۰-۳۴۵۶-۷۸۹۰',
    shabaNumber: business.shabaNumber || 'IR120560084080001234567890',
    accountHolder: business.accountHolder || 'علی احمدی',
    defaultTemplate: (business.defaultTemplate || 'modern') as InvoiceTemplateType,
    accentColor: business.accentColor || '#2563EB',
  });

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleFinish = () => {
    completeOnboarding(formData);
    onClose();
  };

  const steps = [
    { num: 1, label: 'اطلاعات کسب‌وکار', icon: Building2 },
    { num: 2, label: 'اطلاعات آدرس و تماس', icon: Phone },
    { num: 3, label: 'اطلاعات بانکی', icon: CreditCard },
    { num: 4, label: 'قالب و ظاهر فاکتور', icon: Palette },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="راه‌اندازی و تنظیمات کسب‌وکار"
      subtitle="تنظیم اطلاعات پایه فاکتورها، حساب بانکی و مشخصات فروشنده"
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* Step Indicator */}
        <div className="flex items-center justify-between px-2 pt-1 pb-3 border-b border-slate-100">
          {steps.map((s) => {
            const Icon = s.icon;
            const isDone = step > s.num;
            const isCurrent = step === s.num;
            return (
              <div key={s.num} className="flex flex-col items-center gap-1.5 flex-1 text-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isDone
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : isCurrent
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-xs'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
                </div>
                <span
                  className={`text-[10px] hidden sm:block font-medium ${
                    isCurrent ? 'text-blue-600 font-bold' : 'text-slate-500'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Step 1: Business Info */}
        {step === 1 && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800">مشخصات اولیه فروشگاه / شرکت</h4>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نام کسب‌وکار یا برند <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-xs sm:text-sm font-medium focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نوع کسب‌وکار
              </label>
              <select
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-xs sm:text-sm bg-white focus:border-blue-500 outline-none"
              >
                <option value="فروشگاه و خدمات فناوری">فروشگاه و خدمات فناوری</option>
                <option value="شرکت خدماتی و بازرگانی">شرکت خدماتی و بازرگانی</option>
                <option value="فریلنسر / طراحی و برنامه‌نویسی">فریلنسر / طراحی و برنامه‌نویسی</option>
                <option value="فروشگاه اینترنتی و حضوری">فروشگاه اینترنتی و حضوری</option>
                <option value="پیمانکاری و مهندسی">پیمانکاری و مهندسی</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">واحد پول</label>
                <select
                  value={formData.currency}
                  onChange={(e) => handleChange('currency', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs bg-white focus:border-blue-500 outline-none"
                >
                  <option value="ریال">ریال (IRR)</option>
                  <option value="دلار">دلار ($ USD)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  درصد مالیات پیش‌فرض
                </label>
                <input
                  type="number"
                  value={formData.defaultTaxRate}
                  onChange={(e) => handleChange('defaultTaxRate', Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs focus:border-blue-500 outline-none font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Contact & Address */}
        {step === 2 && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800">اطلاعات تماس و نشانی فروشنده</h4>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نشانی دقیق دفتر / فروشگاه
              </label>
              <textarea
                rows={2}
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-xs focus:border-blue-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  تلفن تماس ثابت یا همراه
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ایمیل</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs focus:border-blue-500 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Banking Info */}
        {step === 3 && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800">اطلاعات واریز وجه جهت درج در فاکتور</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نام بانک</label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) => handleChange('bankName', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نام صاحب حساب
                </label>
                <input
                  type="text"
                  value={formData.accountHolder}
                  onChange={(e) => handleChange('accountHolder', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">شماره کارت</label>
              <input
                type="text"
                value={formData.cardNumber}
                onChange={(e) => handleChange('cardNumber', e.target.value)}
                placeholder="۶۲۱۹-۸۶۱۰-..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs font-mono tracking-wider focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">شماره شبا (IBAN)</label>
              <input
                type="text"
                value={formData.shabaNumber}
                onChange={(e) => handleChange('shabaNumber', e.target.value)}
                placeholder="IR..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 text-xs font-mono focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 4: Template & Style */}
        {step === 4 && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800">قالب ظاهری و رنگ سازمانی فاکتورها</h4>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'modern', label: 'مدرن', desc: 'نوار رنگی و فونت روز' },
                { id: 'minimal', label: 'مینیمال', desc: 'ساده و بدون خطوط اضافه' },
                { id: 'classic', label: 'رسمی', desc: 'استاندارد شرکتی و دارایی' },
              ].map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => handleChange('defaultTemplate', tmpl.id)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    formData.defaultTemplate === tmpl.id
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900 font-bold ring-2 ring-blue-600/20'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="block text-xs font-bold">{tmpl.label}</span>
                  <span className="text-[10px] text-slate-500 mt-1 block">{tmpl.desc}</span>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                رنگ سازمانی فاکتور
              </label>
              <div className="flex items-center gap-3">
                {['#2563EB', '#10B981', '#6366F1', '#0F172A', '#D97706', '#E11D48'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleChange('accentColor', c)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${
                      formData.accentColor === c ? 'scale-110 border-slate-900 shadow-md' : 'border-white'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl hover:bg-slate-100"
            >
              <ArrowRight className="w-4 h-4" />
              مرحله قبل
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex items-center gap-1 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-xl shadow-md shadow-blue-600/20 active:scale-95 transition-all"
            >
              مرحله بعد
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-6 py-2.5 rounded-xl shadow-md shadow-emerald-600/25 active:scale-95 transition-all"
            >
              <Check className="w-4 h-4" />
              تکمیل و ذخیره اطلاعات
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};
