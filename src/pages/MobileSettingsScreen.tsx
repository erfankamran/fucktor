import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { InvoiceTemplateType, TemplateOrientation } from '../types';
import { defaultStampPresets, defaultSignaturePresets } from '../data/defaultAssets';
import { normalizeTemplateId } from '../data/templateRegistry';
import { TemplatePreviewSelector } from '../components/invoice/TemplatePreviewSelector';
import { ConfirmDeleteSheet } from '../components/common/ConfirmDeleteSheet';
import {
  Building2,
  CreditCard,
  FileCheck,
  RotateCcw,
  Check,
  Stamp,
  PenTool,
  Upload,
  Trash2,
  Landmark,
  ChevronLeft,
  Plus,
  Users,
} from 'lucide-react';
import { formatCardNumber, formatIban, toPersianDigits } from '../data/iranianBanks';

export const MobileSettingsScreen: React.FC = () => {
  const {
    business,
    users,
    user,
    updateBusiness,
    resetToMockData,
    showToast,
    paymentAccounts,
    navigate,
  } = useApp();

  const [name, setName] = useState(business.name);
  const [phone, setPhone] = useState(business.phone);
  const [address, setAddress] = useState(business.address);
  const [nationalId, setNationalId] = useState(business.nationalId || '');
  const [economicCode, setEconomicCode] = useState(business.economicCode || '');
  const [bankName, setBankName] = useState(business.bankName || '');
  const [cardNumber, setCardNumber] = useState(business.cardNumber || '');
  const [shabaNumber, setShabaNumber] = useState(business.shabaNumber || '');

  // Stamp & Signature state
  const [stampUrl, setStampUrl] = useState(business.stampUrl || defaultStampPresets[0].url);
  const [signatureUrl, setSignatureUrl] = useState(business.signatureUrl || defaultSignaturePresets[0].url);
  const [showStampByDefault, setShowStampByDefault] = useState<boolean>(business.showStampByDefault ?? true);
  const [showSignatureByDefault, setShowSignatureByDefault] = useState<boolean>(business.showSignatureByDefault ?? true);

  // Template & Orientation state
  const [defaultOrientation, setDefaultOrientation] = useState<TemplateOrientation>(
    business.defaultOrientation === 'horizontal' || business.defaultTemplate?.startsWith('horizontal-')
      ? 'horizontal'
      : 'vertical'
  );
  const [defaultTemplate, setDefaultTemplate] = useState<InvoiceTemplateType>(
    normalizeTemplateId(business.defaultTemplate)
  );
  const [taxRate, setTaxRate] = useState<number>(business.taxRate || 10);
  const [isResetSheetOpen, setIsResetSheetOpen] = useState(false);

  const stampInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);

  // Upload handlers
  const handleStampUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStampUrl(reader.result);
        showToast('مهر جدید بارگذاری شد', 'تصویر مهر با موفقیت ثبت گردید.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSignatureUrl(reader.result);
        showToast('امضای جدید بارگذاری شد', 'تصویر امضا با موفقیت ثبت گردید.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusiness({
      name,
      phone,
      address,
      nationalId,
      economicCode,
      bankName,
      cardNumber,
      shabaNumber,
      stampUrl,
      signatureUrl,
      showStampByDefault,
      showSignatureByDefault,
      defaultOrientation,
      defaultTemplate,
      taxRate,
      currency: 'ریال',
    });
    showToast('تنظیمات با موفقیت ذخیره شد', 'اطلاعات کسب‌وکار و قالب‌ها به‌روزرسانی شدند.');
  };

  const handleResetData = () => {
    setIsResetSheetOpen(true);
  };

  return (
    <div className="flex-1 p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="pt-1">
        <h1 className="text-xl font-black text-slate-900">تنظیمات کسب‌وکار</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          مشخصات فروشنده، مهر و امضا، حساب بانکی و قالب‌های فاکتور
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* Currency Notice Card */}
        <div className="bg-[#F5F2FF] p-3.5 rounded-2xl border border-[#E3DAF9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#7261DF] text-white flex items-center justify-center font-black text-xs">
              ریال
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#241D42]">واحد پول رسمی: ریال ایران</h3>
              <p className="text-[10px] text-[#5F5586]">تمامی فاکتورها، ارقام و فایل‌های PDF با ریال محاسبه می‌گردند</p>
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold bg-white text-[#5342B8] px-2 py-1 rounded-lg border border-[#DDD4FA]">
            IRR
          </span>
        </div>

        {/* Business Profile Section */}
        <div className="bg-white p-4 rounded-3xl border border-[#ECE7F8] shadow-2xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#F4F0FC]">
            <Building2 className="w-4 h-4 text-[#5B49C6]" />
            <h2 className="text-xs font-bold text-[#241D42]">مشخصات فروشنده در فاکتور</h2>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نام کسب‌وکار یا فروشگاه *
            </label>
            <input
              type="text"
              required
              placeholder="مثال: فروشگاه مرکزی..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              شماره تلفن تماس *
            </label>
            <input
              type="text"
              required
              placeholder="۰۲۱-..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
              dir="ltr"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                شناسه / کد ملی
              </label>
              <input
                type="text"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                کد اقتصادی
              </label>
              <input
                type="text"
                value={economicCode}
                onChange={(e) => setEconomicCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نشانی کامل
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>
        </div>

        {/* STAMP & SIGNATURE SECTION */}
        <div className="bg-white p-4 rounded-3xl border border-[#ECE7F8] shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#F4F0FC]">
            <div className="flex items-center gap-2">
              <Stamp className="w-4 h-4 text-[#5B49C6]" />
              <h2 className="text-xs font-bold text-[#241D42]">تنظیمات مهر و امضای رسمی</h2>
            </div>
            <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md font-bold">
              چاپ در فاکتور
            </span>
          </div>

          {/* Stamp Settings */}
          <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-200/70 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800">مهر فروشگاه / شرکت</span>
                {stampUrl && (
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                    تنظیم شده ✓
                  </span>
                )}
              </div>

              {/* Toggle show stamp */}
              <label className="flex items-center gap-1.5 cursor-pointer">
                <span className="text-[11px] text-slate-600 font-medium">نمایش پیش‌فرض:</span>
                <input
                  type="checkbox"
                  checked={showStampByDefault}
                  onChange={(e) => setShowStampByDefault(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#7261DF]"
                />
              </label>
            </div>

            {/* Stamp Preview and Actions */}
            <div className="flex items-center gap-3">
              <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 shadow-2xs">
                {stampUrl ? (
                  <img src={stampUrl} alt="مهر فروشگاه" className="max-w-full max-h-full object-contain" />
                ) : (
                  <div className="text-center text-slate-300">
                    <Stamp className="w-6 h-6 mx-auto mb-0.5" />
                    <span className="text-[9px]">بدون مهر</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 flex-1">
                <input
                  type="file"
                  ref={stampInputRef}
                  onChange={handleStampUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => stampInputRef.current?.click()}
                  className="w-full py-1.5 px-2.5 rounded-xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-95 text-white text-[11px] font-bold transition-all flex items-center justify-center gap-1 shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>بارگذاری مهر دلخواه</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setStampUrl(defaultStampPresets[0].url)}
                    className="flex-1 py-1 px-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[10px] text-slate-700 font-medium truncate"
                  >
                    مهر آبی شرکتی
                  </button>
                  <button
                    type="button"
                    onClick={() => setStampUrl(defaultStampPresets[1].url)}
                    className="flex-1 py-1 px-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[10px] text-slate-700 font-medium truncate"
                  >
                    مهر قرمز بازرگانی
                  </button>
                  {stampUrl && (
                    <button
                      type="button"
                      onClick={() => setStampUrl('')}
                      className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 border border-rose-100"
                      title="حذف مهر"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Signature Settings */}
          <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-200/70 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800">امضای رسمی صادرکننده</span>
                {signatureUrl && (
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                    تنظیم شده ✓
                  </span>
                )}
              </div>

              {/* Toggle show signature */}
              <label className="flex items-center gap-1.5 cursor-pointer">
                <span className="text-[11px] text-slate-600 font-medium">نمایش پیش‌فرض:</span>
                <input
                  type="checkbox"
                  checked={showSignatureByDefault}
                  onChange={(e) => setShowSignatureByDefault(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#7261DF]"
                />
              </label>
            </div>

            {/* Signature Preview and Actions */}
            <div className="flex items-center gap-3">
              <div className="w-24 h-16 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 shadow-2xs">
                {signatureUrl ? (
                  <img src={signatureUrl} alt="امضای رسمی" className="max-w-full max-h-full object-contain" />
                ) : (
                  <div className="text-center text-slate-300">
                    <PenTool className="w-5 h-5 mx-auto mb-0.5" />
                    <span className="text-[9px]">بدون امضا</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 flex-1">
                <input
                  type="file"
                  ref={signatureInputRef}
                  onChange={handleSignatureUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => signatureInputRef.current?.click()}
                  className="w-full py-1.5 px-2.5 rounded-xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-95 text-white text-[11px] font-bold transition-all flex items-center justify-center gap-1 shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>بارگذاری امضای دلخواه</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSignatureUrl(defaultSignaturePresets[0].url)}
                    className="flex-1 py-1 px-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[10px] text-slate-700 font-medium truncate"
                  >
                    امضای سنتی
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignatureUrl(defaultSignaturePresets[1].url)}
                    className="flex-1 py-1 px-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[10px] text-slate-700 font-medium truncate"
                  >
                    امضای رسمی مدیر
                  </button>
                  {signatureUrl && (
                    <button
                      type="button"
                      onClick={() => setSignatureUrl('')}
                      className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 border border-rose-100"
                      title="حذف امضا"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bank & Payment Accounts (Core Entity) */}
        <div className="bg-white p-4 rounded-3xl border border-[#ECE7F8] shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#F4F0FC]">
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[#5B49C6]" />
              <h2 className="text-xs font-bold text-[#241D42]">حساب‌ها و کارت‌های بانکی فروشنده</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('payment-accounts')}
              className="text-xs text-[#5342B8] hover:text-[#3A2B96] font-bold flex items-center gap-1 bg-[#F4F0FC] px-2.5 py-1 rounded-lg"
            >
              <span>مدیریت کامل ({toPersianDigits(paymentAccounts.length)})</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-[11px] text-slate-500">
            شما می‌توانید چند حساب و کارت بانکی ذخیره کرده و در هر فاکتور حساب واریز مورد نظر را مشخص نمایید.
          </p>

          {/* Quick List of Active Accounts */}
          <div className="space-y-2">
            {paymentAccounts.slice(0, 3).map((acc) => (
              <div
                key={acc.id}
                onClick={() => navigate('payment-accounts')}
                className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200/70 flex items-center justify-between cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                    {acc.type === 'bank_card' ? (
                      <CreditCard className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Landmark className="w-4 h-4 text-slate-800" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">{acc.title}</span>
                      {acc.isDefault && (
                        <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded">
                          پیش‌فرض
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500">
                      {acc.bankName} {acc.accountHolderName ? `• ${acc.accountHolderName}` : ''}
                    </p>
                  </div>
                </div>

                <div className="text-left font-mono text-[11px] text-slate-700 font-semibold" dir="ltr">
                  {acc.cardNumber ? formatCardNumber(acc.cardNumber) : acc.iban ? formatIban(acc.iban).slice(0, 14) + '...' : acc.accountNumber}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('payment-accounts')}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200/80 active:scale-98 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>افزودن حساب یا کارت جدید</span>
          </button>
        </div>

        {/* System Users Quick Card */}
        <div className="bg-white p-4 rounded-3xl border border-[#ECE7F8] shadow-2xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#E4F7F0] text-[#1E8268] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs font-bold text-[#241D42] truncate">
                کاربران و اپراتورهای سامانه ({toPersianDigits(users.length)})
              </h2>
              <p className="text-[11px] text-[#6A608E] truncate mt-0.5">
                کاربر فعال:{' '}
                {user.name
                  ? `${user.name}${user.role ? ` · ${user.role}` : ''}`
                  : 'کاربری انتخاب نشده'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('customers')}
            className="text-xs font-bold text-[#5342B8] bg-[#ECE6FE] hover:bg-[#E0D6FD] px-3 py-1.5 rounded-xl shrink-0 transition-colors"
          >
            مدیریت
          </button>
        </div>

        {/* DEFAULT TEMPLATE (2 OFFICIAL TEMPLATES WITH VISUAL PREVIEW) & TAX */}
        <div className="bg-white p-4 rounded-3xl border border-[#ECE7F8] shadow-2xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#F4F0FC]">
            <FileCheck className="w-4 h-4 text-[#5B49C6]" />
            <h2 className="text-xs font-bold text-[#241D42]">انتخاب قالب پیش‌فرض (عمودی و افقی) و مالیات</h2>
          </div>

          <TemplatePreviewSelector
            selectedOrientation={defaultOrientation}
            onSelectOrientation={(orientation, template) => {
              setDefaultOrientation(orientation);
              setDefaultTemplate(template);
            }}
            business={{
              ...business,
              name,
              phone,
              address,
              nationalId,
              economicCode,
              stampUrl,
              signatureUrl,
            }}
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نرخ مالیات بر ارزش افزوده پیش‌فرض (درصد)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={taxRate}
              onChange={(e) => setTaxRate(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          className="w-full py-3.5 px-4 rounded-2xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-95 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
        >
          <Check className="w-4 h-4 stroke-[2.5]" />
          <span>ذخیره کلیه تنظیمات</span>
        </button>
      </form>

      {/* Reset / Clear Data (Preserve Stamp & Signature) */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleResetData}
          className="w-full py-3 px-4 rounded-2xl border border-dashed border-[#D3C7FA] hover:bg-[#F4F0FC] active:scale-95 text-[#5342B8] font-bold text-xs transition-all flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4 text-[#7261DF]" />
          <span>پاکسازی و بازنشانی داده‌های برنامه (حفظ مهر و امضا)</span>
        </button>
      </div>

      {/* App Info Footer */}
      <div className="text-center pt-2 text-[11px] text-slate-400 space-y-0.5">
        <p className="font-bold text-slate-600">فاکتورپرو همراه • نسخه ۲.۰.۰</p>
        <p>صدور تخصصی فاکتور فروش و پیش‌فروش با ۲ قالب رسمی عمودی و افقی</p>
      </div>

      {/* Confirm Reset Bottom Sheet */}
      <ConfirmDeleteSheet
        isOpen={isResetSheetOpen}
        onClose={() => setIsResetSheetOpen(false)}
        onConfirm={() => resetToMockData()}
        title="پاکسازی اطلاعات برنامه"
        description="تمام فاکتورها، پیش‌فاکتورها، مشتریان، کالاها و حساب‌های بانکی پاک می‌شوند اما اطلاعات مهر و امضای شما حفظ خواهد شد. ادامه می‌دهید؟"
        confirmLabel="پاکسازی اطلاعات"
      />
    </div>
  );
};
