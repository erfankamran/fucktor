import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { InvoiceTemplateType } from '../types';
import {
  Building2,
  Stamp,
  PenTool,
  CreditCard,
  Percent,
  Palette,
  RotateCcw,
  Save,
  Check,
  Upload,
  Trash2,
  Image as ImageIcon,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const {
    business,
    updateBusiness,
    saveStamp,
    removeStamp,
    saveSignature,
    removeSignature,
    resetToMockData,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'profile' | 'stamp-signature' | 'banking' | 'template' | 'tax'
  >('profile');

  const [formData, setFormData] = useState({
    name: business.name || '',
    legalName: business.legalName || '',
    accountHolder: business.accountHolder || '',
    phone: business.phone || '',
    email: business.email || '',
    website: business.website || '',
    address: business.address || '',
    postalCode: business.postalCode || '',
    nationalId: business.nationalId || '',
    economicCode: business.economicCode || '',
    registrationNumber: business.registrationNumber || '',
    currency: business.currency || 'ریال',
    defaultTaxRate: business.defaultTaxRate ?? 10,
    invoicePrefix: business.invoicePrefix || 'INV-',
    defaultPaymentTerms: business.defaultPaymentTerms || 'نقدی یا کارت به کارت',
    footerText: business.footerText || '',
    defaultTemplate: business.defaultTemplate as InvoiceTemplateType,
    accentColor: business.accentColor || '#2563EB',
    bankName: business.bankName || '',
    accountNumber: business.accountNumber || '',
    cardNumber: business.cardNumber || '',
    shabaNumber: business.shabaNumber || '',
    logoUrl: business.logoUrl || '',
    showStampByDefault: business.showStampByDefault ?? true,
    showSignatureByDefault: business.showSignatureByDefault ?? true,
  });

  const stampInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateBusiness(formData);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setFormData((prev) => ({ ...prev, logoUrl: base64 }));
      updateBusiness({ logoUrl: base64 });
      showToast('لوگوی کسب‌وکار ذخیره شد.');
    };
    reader.readAsDataURL(file);
  };

  const handleStampUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      saveStamp(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      saveSignature(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    if (window.confirm('آیا از بازنشانی کلیه داده‌های برنامه به حالت اولیه اطمینان دارید؟')) {
      resetToMockData();
    }
  };

  const tabs = [
    { id: 'profile', label: 'مشخصات کسب‌وکار', icon: Building2 },
    { id: 'stamp-signature', label: 'مهر و امضا', icon: Stamp },
    { id: 'banking', label: 'حساب‌های بانکی', icon: CreditCard },
    { id: 'template', label: 'قالب و ظاهر فاکتور', icon: Palette },
    { id: 'tax', label: 'مالیات و شماره‌گذاری', icon: Percent },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            تنظیمات کسب‌وکار و سیستم
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            پیکربندی هویت تجاری، مهر و امضای رسمی، حساب‌های بانکی و قالب پیش‌فرض فاکتورها
          </p>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 text-xs text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl border border-rose-200 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>بازنشانی به داده‌های اولیه</span>
        </button>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-1 text-xs font-bold no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Tab 1: Profile */}
        {activeTab === 'profile' && (
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>اطلاعات پایه کسب‌وکار</span>
            </h2>

            {/* Logo Upload Section */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                {formData.logoUrl ? (
                  <img
                    src={formData.logoUrl}
                    alt="Logo"
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-300" />
                )}
              </div>

              <div className="flex-1 text-center sm:text-right">
                <p className="text-xs font-bold text-slate-800">لوگوی اختصاصی کسب‌وکار</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  این لوگو در بالای تمامی فاکتورها و پیش‌فاکتورها نمایش داده خواهد شد. (فرمت PNG با پس‌زمینه شفاف پیشنهاد می‌شود)
                </p>

                <div className="flex items-center justify-center sm:justify-start gap-2 mt-2.5">
                  <input
                    type="file"
                    ref={logoInputRef}
                    onChange={handleLogoUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{formData.logoUrl ? 'تغییر لوگو' : 'بارگذاری لوگو'}</span>
                  </button>

                  {formData.logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormData((p) => ({ ...p, logoUrl: '' }));
                        updateBusiness({ logoUrl: '' });
                      }}
                      className="px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-medium transition-colors"
                    >
                      حذف لوگو
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نام تجاری کسب‌وکار <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نام صاحب کسب‌وکار / نام قانونی <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.accountHolder}
                  onChange={(e) => handleChange('accountHolder', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  شماره تماس <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500 text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ایمیل رسمی</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500 text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">وب‌سایت</label>
                <input
                  type="text"
                  value={formData.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500 text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">کد پستی</label>
                <input
                  type="text"
                  value={formData.postalCode}
                  onChange={(e) => handleChange('postalCode', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500 text-left"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">نشانی کامل</label>
              <textarea
                rows={2}
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  شناسه ملی / کد ملی
                </label>
                <input
                  type="text"
                  value={formData.nationalId}
                  onChange={(e) => handleChange('nationalId', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">کد اقتصادی</label>
                <input
                  type="text"
                  value={formData.economicCode}
                  onChange={(e) => handleChange('economicCode', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">شماره ثبت</label>
                <input
                  type="text"
                  value={formData.registrationNumber}
                  onChange={(e) => handleChange('registrationNumber', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-left"
                  dir="ltr"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Stamp & Signature Management */}
        {activeTab === 'stamp-signature' && (
          <div className="space-y-5">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Stamp className="w-5 h-5 text-blue-600" />
                    <span>مدیریت مهر کسب‌وکار</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    مهر آپلود شده در سیستم ذخیره می‌شود و نیازی به آپلود مجدد در هر فاکتور نیست.
                  </p>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showStampByDefault}
                    onChange={(e) => handleChange('showStampByDefault', e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-slate-300"
                  />
                  <span className="text-xs font-semibold text-slate-700">نمایش پیش‌فرض مهر در فاکتورها</span>
                </label>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-32 h-32 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex items-center justify-center p-2 overflow-hidden shrink-0 shadow-inner">
                  {business.stampUrl ? (
                    <img
                      src={business.stampUrl}
                      alt="مهر فروشگاه"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-center p-2">
                      <Stamp className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                      <span className="text-[10px] text-slate-400 font-medium">مهری بارگذاری نشده</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 text-center sm:text-right">
                  <p className="text-xs font-bold text-slate-800">بارگذاری تصویر مهر رسمی</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    تصویر اسکن شده یا خروجی گرافیکی مهر خود را با فرمت PNG بدون پس‌زمینه (Transparent) آپلود کنید تا بر روی فاکتورها و پیش‌فاکتورها با ظاهر طبیعی درج شود.
                  </p>

                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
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
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{business.stampUrl ? 'تغییر مهر' : 'افزودن مهر'}</span>
                    </button>

                    {business.stampUrl && (
                      <button
                        type="button"
                        onClick={removeStamp}
                        className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold border border-rose-200 transition-colors"
                      >
                        حذف مهر
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Signature Management */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <PenTool className="w-5 h-5 text-indigo-600" />
                    <span>مدیریت امضای رسمی</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    امضای دیجیتال یا اسکن شده را یکبار آپلود کنید و در تمامی پیش‌نویس‌ها و فاکتورها استفاده کنید.
                  </p>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showSignatureByDefault}
                    onChange={(e) => handleChange('showSignatureByDefault', e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-slate-300"
                  />
                  <span className="text-xs font-semibold text-slate-700">نمایش پیش‌فرض امضا در فاکتورها</span>
                </label>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-36 h-28 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex items-center justify-center p-2 overflow-hidden shrink-0 shadow-inner">
                  {business.signatureUrl ? (
                    <img
                      src={business.signatureUrl}
                      alt="امضا"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-center p-2">
                      <PenTool className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                      <span className="text-[10px] text-slate-400 font-medium">امضایی بارگذاری نشده</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 text-center sm:text-right">
                  <p className="text-xs font-bold text-slate-800">بارگذاری تصویر امضا</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    امضای دست‌نویس اسکن شده را جهت درج در انتهای سند در کنار مهر یا جداگانه بارگذاری فرمایید.
                  </p>

                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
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
                      className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{business.signatureUrl ? 'تغییر امضا' : 'افزودن امضا'}</span>
                    </button>

                    {business.signatureUrl && (
                      <button
                        type="button"
                        onClick={removeSignature}
                        className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold border border-rose-200 transition-colors"
                      >
                        حذف امضا
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Banking */}
        {activeTab === 'banking' && (
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
              <CreditCard className="w-4 h-4 text-blue-600" />
              <span>مشخصات حساب‌های بانکی و واریز</span>
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              این اطلاعات در پایین فاکتورها جهت واریز وجه توسط خریدار درج خواهد شد:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نام بانک</label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) => handleChange('bankName', e.target.value)}
                  placeholder="مثلاً بانک ملت، بانک سامان"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نام صاحب حساب</label>
                <input
                  type="text"
                  value={formData.accountHolder}
                  onChange={(e) => handleChange('accountHolder', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">شماره شبا (IBAN)</label>
                <input
                  type="text"
                  value={formData.shabaNumber}
                  onChange={(e) => handleChange('shabaNumber', e.target.value)}
                  placeholder="IR..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500 text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">شماره کارت (۱۶ رقمی)</label>
                <input
                  type="text"
                  value={formData.cardNumber}
                  onChange={(e) => handleChange('cardNumber', e.target.value)}
                  placeholder="۶۰۳۷-۹۹..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500 text-left"
                  dir="ltr"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">شماره حساب</label>
                <input
                  type="text"
                  value={formData.accountNumber}
                  onChange={(e) => handleChange('accountNumber', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500 text-left"
                  dir="ltr"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Template & Appearance */}
        {activeTab === 'template' && (
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-1">
              <Palette className="w-4 h-4 text-blue-600" />
              <span>انتخاب قالب پیش‌فرض فاکتور (۱۰ قالب عمودی و افقی)</span>
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              فاکتورهای شما با قالب دلخواه رندر و خروجی PDF استاندارد تهیه خواهد شد.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { id: 'vertical-modern', name: 'عمودی مدرن', desc: 'کادربندی تمیز با نوار هدر' },
                { id: 'vertical-classic', name: 'عمودی رسمی دارایی', desc: 'جدول کامل ماده ۱۹ ارزش افزوده' },
                { id: 'vertical-minimal', name: 'عمودی مینیمال', desc: 'طراحی خطی ساده و خوانا' },
                { id: 'vertical-simple', name: 'عمودی ساده فروشگاهی', desc: 'رسید فروشگاهی متمرکز' },
                { id: 'vertical-elegant', name: 'عمودی سازمانی شیک', desc: 'استایل لوکس با تفکیک دقیق' },
                { id: 'horizontal-modern', name: 'افقی مدرن (Landscape)', desc: 'قالب افقی با ستون‌های عریض' },
                { id: 'horizontal-classic', name: 'افقی رسمی شرکتی', desc: 'افقی اداری استاندارد' },
                { id: 'horizontal-minimal', name: 'افقی مینیمال', desc: 'افقی فشرده کم‌جوهر' },
                { id: 'horizontal-compact', name: 'افقی فشرده', desc: 'مناسب اقلام زیاد در یک برگ' },
                { id: 'horizontal-creative', name: 'افقی نوآورانه', desc: 'رنگ‌بندی پویا و نشان تجاری' },
              ].map((tmpl) => (
                <div
                  key={tmpl.id}
                  onClick={() => handleChange('defaultTemplate', tmpl.id)}
                  className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    formData.defaultTemplate === tmpl.id
                      ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900">{tmpl.name}</span>
                    {formData.defaultTemplate === tmpl.id && (
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{tmpl.desc}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700 mb-2">رنگ سازمانی و سربرگ</label>
              <div className="flex items-center gap-3">
                {['#2563EB', '#0D9488', '#059669', '#D97706', '#4F46E5', '#1E293B'].map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleChange('accentColor', color)}
                    style={{ backgroundColor: color }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform ${
                      formData.accentColor === color ? 'scale-110 ring-2 ring-offset-2 ring-slate-400' : ''
                    }`}
                  >
                    {formData.accentColor === color && <Check className="w-4 h-4 text-white stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Tax & Numbering */}
        {activeTab === 'tax' && (
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
              <Percent className="w-4 h-4 text-blue-600" />
              <span>تنظیمات مالیاتی، واحد پول و شماره‌گذاری</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  واحد پول رسمی
                </label>
                <input
                  type="text"
                  disabled
                  value="ریال (واحد رسمی)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-600 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نرخ پیش‌فرض مالیات بر ارزش افزوده (٪)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.defaultTaxRate}
                  onChange={(e) => handleChange('defaultTaxRate', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  پیشوند شماره فاکتور
                </label>
                <input
                  type="text"
                  value={formData.invoicePrefix}
                  onChange={(e) => handleChange('invoicePrefix', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  شرایط پرداخت پیش‌فرض
                </label>
                <input
                  type="text"
                  value={formData.defaultPaymentTerms}
                  onChange={(e) => handleChange('defaultPaymentTerms', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                متن پاورقی پیش‌فرض فاکتور
              </label>
              <textarea
                rows={2}
                value={formData.footerText}
                onChange={(e) => handleChange('footerText', e.target.value)}
                placeholder="از خرید شما متشکریم..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs resize-none"
              />
            </div>
          </div>
        )}

        {/* Global Save Button */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-blue-600/25 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>ذخیره تنظیمات</span>
          </button>
        </div>
      </form>
    </div>
  );
};
