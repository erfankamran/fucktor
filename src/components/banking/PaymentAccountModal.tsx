import React, { useState, useEffect } from 'react';
import {
  PaymentAccount,
  PaymentAccountType,
  BankAccountType,
} from '../../types';
import {
  IRANIAN_BANKS,
  IranianBank,
  detectBankFromCard,
  formatCardNumber,
  formatIban,
  normalizeCardNumber,
  normalizeIban,
  toPersianDigits,
  validateCardNumber,
  validateIban,
} from '../../data/iranianBanks';
import {
  X,
  CreditCard,
  Landmark,
  Check,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Star,
} from 'lucide-react';

interface PaymentAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (account: PaymentAccount) => void;
  editingAccount?: PaymentAccount | null;
}

export const PaymentAccountModal: React.FC<PaymentAccountModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingAccount,
}) => {
  const isEditing = !!editingAccount;

  // Progressive Question: Type selection
  const [type, setType] = useState<PaymentAccountType>(
    editingAccount?.type || 'bank_account'
  );
  const [title, setTitle] = useState(editingAccount?.title || '');
  const [bankName, setBankName] = useState(editingAccount?.bankName || 'بانک ملت');
  const [isCustomBank, setIsCustomBank] = useState(false);
  const [accountHolderName, setAccountHolderName] = useState(
    editingAccount?.accountHolderName || ''
  );
  const [accountNumber, setAccountNumber] = useState(
    editingAccount?.accountNumber || ''
  );
  const [cardNumber, setCardNumber] = useState(editingAccount?.cardNumber || '');
  const [iban, setIban] = useState(editingAccount?.iban || '');
  const [accountType, setAccountType] = useState<BankAccountType>(
    editingAccount?.accountType || 'current'
  );
  const [isDefault, setIsDefault] = useState(editingAccount?.isDefault ?? false);
  const [notes, setNotes] = useState(editingAccount?.notes || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Reset or initialize on open
  useEffect(() => {
    if (editingAccount) {
      setType(editingAccount.type);
      setTitle(editingAccount.title);
      setBankName(editingAccount.bankName);
      setIsCustomBank(
        !IRANIAN_BANKS.some((b) => b.name === editingAccount.bankName)
      );
      setAccountHolderName(editingAccount.accountHolderName || '');
      setAccountNumber(editingAccount.accountNumber || '');
      setCardNumber(editingAccount.cardNumber || '');
      setIban(editingAccount.iban || '');
      setAccountType(editingAccount.accountType || 'current');
      setIsDefault(editingAccount.isDefault);
      setNotes(editingAccount.notes || '');
    } else {
      setType('bank_account');
      setTitle('');
      setBankName('بانک ملت');
      setIsCustomBank(false);
      setAccountHolderName('');
      setAccountNumber('');
      setCardNumber('');
      setIban('');
      setAccountType('current');
      setIsDefault(false);
      setNotes('');
    }
    setErrorMsg(null);
  }, [editingAccount, isOpen]);

  // Real-time detection of bank from card number
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const clean = normalizeCardNumber(raw);
    setCardNumber(clean);

    if (clean.length >= 6) {
      const detected = detectBankFromCard(clean);
      if (detected && !isCustomBank) {
        setBankName(detected.name);
        if (!title || title.startsWith('کارت بانک')) {
          setTitle(`کارت ${detected.shortName}`);
        }
      }
    }
  };

  const handleIbanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const clean = normalizeIban(raw);
    setIban(clean);
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('لطفاً یک عنوان برای شناسایی این حساب یا کارت بنویسید.');
      return;
    }

    if (!bankName.trim()) {
      setErrorMsg('انتخاب نام بانک الزامی است.');
      return;
    }

    if (type === 'bank_card') {
      const val = validateCardNumber(cardNumber);
      if (!val.isValid) {
        setErrorMsg(val.error || 'شماره کارت نامعتبر است.');
        return;
      }
    }

    if (type === 'bank_account') {
      if (!accountHolderName.trim()) {
        setErrorMsg('نام صاحب حساب الزامی است.');
        return;
      }
      if (iban.trim()) {
        const val = validateIban(iban);
        if (!val.isValid) {
          setErrorMsg(val.error || 'شماره شبا نامعتبر است.');
          return;
        }
      }
    }

    const payload: any = {
      id: editingAccount?.id || `acc-${Date.now()}`,
      businessId: editingAccount?.businessId || 'biz-1',
      title: title.trim(),
      type,
      bankName: bankName.trim(),
      accountHolderName: accountHolderName.trim() || undefined,
      accountNumber: type === 'bank_account' && accountNumber.trim() ? accountNumber.trim() : undefined,
      cardNumber: type === 'bank_card' && cardNumber.trim() ? normalizeCardNumber(cardNumber) : undefined,
      iban: type === 'bank_account' && iban.trim() ? normalizeIban(iban) : undefined,
      accountType: type === 'bank_account' ? accountType : undefined,
      isDefault,
      isActive: editingAccount?.isActive ?? true,
      notes: notes.trim() || undefined,
      createdAt: editingAccount?.createdAt || '',
      updatedAt: editingAccount?.updatedAt || '',
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden text-right"
        dir="rtl"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              {type === 'bank_card' ? (
                <CreditCard className="w-5 h-5" />
              ) : (
                <Landmark className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm sm:text-base">
                {isEditing ? 'ویرایش اطلاعات حساب یا کارت' : 'افزودن حساب یا کارت بانکی'}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                ذخیره اطلاعات واریز جهت نمایش شفاف در فاکتورها و پیش‌فاکتورها
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 active:scale-95 transition-all"
            type="button"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Progressive Question: "این اطلاعات مربوط به چیست؟" */}
          <div className="bg-slate-50/90 p-3.5 rounded-2xl border border-slate-200/80 space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              این اطلاعات مربوط به چیست؟
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setType('bank_account');
                  if (!title || title.includes('کارت')) setTitle('حساب اصلی');
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border ${
                  type === 'bank_account'
                    ? 'bg-white text-blue-600 border-blue-500 shadow-xs ring-2 ring-blue-500/10'
                    : 'bg-slate-100/70 text-slate-600 border-transparent hover:bg-slate-200/60'
                }`}
              >
                <Landmark className="w-4 h-4" />
                <span>حساب بانکی</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('bank_card');
                  if (!title || title.includes('حساب')) setTitle('کارت واریز');
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border ${
                  type === 'bank_card'
                    ? 'bg-white text-blue-600 border-blue-500 shadow-xs ring-2 ring-blue-500/10'
                    : 'bg-slate-100/70 text-slate-600 border-transparent hover:bg-slate-200/60'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>کارت بانکی</span>
              </button>
            </div>
          </div>

          {/* Title & Bank Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {type === 'bank_account' ? 'عنوان حساب' : 'عنوان کارت'} *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  type === 'bank_account'
                    ? 'مثال: حساب اصلی شرکت، حساب جاری ملت'
                    : 'مثال: کارت فروشگاه، کارت واریز سریع'
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                required
              />
            </div>

            {/* Bank Name Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نام بانک *
              </label>
              {!isCustomBank ? (
                <div className="space-y-1">
                  <select
                    value={bankName}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setIsCustomBank(true);
                        setBankName('');
                      } else {
                        setBankName(e.target.value);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all cursor-pointer"
                  >
                    {IRANIAN_BANKS.map((bank) => (
                      <option key={bank.id} value={bank.name}>
                        {bank.name}
                      </option>
                    ))}
                    <option value="__custom__">+ سایر بانک‌ها (ورود دستی)</option>
                  </select>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="نام بانک را بنویسید..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-blue-500 outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomBank(false);
                      setBankName('بانک ملت');
                    }}
                    className="px-2.5 py-1 text-[11px] text-slate-500 hover:text-slate-800 underline"
                  >
                    لیست بانک‌ها
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Account Holder Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نام صاحب {type === 'bank_account' ? 'حساب' : 'کارت'} *
            </label>
            <input
              type="text"
              value={accountHolderName}
              onChange={(e) => setAccountHolderName(e.target.value)}
              placeholder="مثال: شرکت فناوری اطلاعات پارس نوین یا نام شخص"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-blue-500 outline-none"
              required
            />
          </div>

          {/* TYPE-SPECIFIC FIELDS */}
          {type === 'bank_card' ? (
            /* Bank Card Fields */
            <div className="space-y-3 bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-800">
                    شماره کارت بانکی (۱۶ رقم) *
                  </label>
                  {cardNumber && (
                    <span className="text-[10px] font-mono text-slate-500">
                      {cardNumber.length} از ۱۶ رقم
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="مثال: ۶۰۳۷۹۹۱۲۳۴۵۶۷۸۹۰"
                  maxLength={19}
                  className="w-full px-3.5 py-2.5 bg-white border border-blue-200 rounded-xl text-xs sm:text-sm font-mono tracking-wider text-slate-800 text-left focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                  dir="ltr"
                  required
                />
                {/* Formatted live preview */}
                {cardNumber.length > 0 && (
                  <div className="mt-1.5 flex items-center justify-between text-xs text-blue-700 font-mono">
                    <span className="text-[11px] text-slate-500">نمایش در فاکتور:</span>
                    <span className="font-bold tracking-widest bg-white px-2 py-0.5 rounded border border-blue-200">
                      {formatCardNumber(cardNumber)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-white/80 p-2.5 rounded-xl border border-blue-100/80">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>امنیت تضمین‌شده:</strong> این سامانه هرگز اطلاعات حساس نظیر CVV2، تاریخ انقضا یا رمز دوم را ذخیره نمی‌کند.
                </span>
              </div>
            </div>
          ) : (
            /* Bank Account Fields */
            <div className="space-y-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Account Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    شماره حساب (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="مثال: ۴۵۲۱۸۹۰۱۲۳"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-800 text-left focus:border-blue-500 outline-none"
                    dir="ltr"
                  />
                </div>

                {/* Account Type */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    نوع حساب
                  </label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value as BankAccountType)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="current">جاری (چک‌دار / شرکت)</option>
                    <option value="short_term">کوتاه‌مدت</option>
                    <option value="long_term">بلندمدت</option>
                    <option value="other">سایر</option>
                  </select>
                </div>
              </div>

              {/* IBAN (شماره شبا) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-800">
                    شماره شبا ایران (IBAN)
                  </label>
                  {iban && (
                    <span className="text-[10px] font-mono text-slate-500">
                      {iban.length} از ۲۶ کاراکتر
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={iban}
                    onChange={handleIbanChange}
                    placeholder="IRxxxxxxxxxxxxxxxxxxxxxxxx"
                    maxLength={26}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-mono tracking-wider text-slate-800 text-left focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none uppercase"
                    dir="ltr"
                  />
                </div>
                {/* Formatted live preview */}
                {iban.length > 0 && (
                  <div className="mt-1.5 flex items-center justify-between text-xs text-blue-700 font-mono">
                    <span className="text-[11px] text-slate-500">نمایش با فرمت استاندارد:</span>
                    <span className="font-bold tracking-wider bg-white px-2 py-0.5 rounded border border-slate-200" dir="ltr">
                      {formatIban(iban)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notes (Optional) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              توضیحات و یادداشت داخلی (اختیاری)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: حساب مخصوص واریزی‌های عمده، جهت واریز حواله پایا"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-blue-500 outline-none"
            />
          </div>

          {/* Is Default Checkbox */}
          <label className="flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/80 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
            />
            <div className="flex-1">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                تنظیم به عنوان حساب / کارت پیش‌فرض دریافت وجه
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                در هنگام صدور فاکتور جدید، این گزینه به صورت خودکار به عنوان مقصد واریز انتخاب می‌شود.
              </p>
            </div>
          </label>

          {/* Sticky/Bottom Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'ذخیره تغییرات' : 'افزودن و ذخیره'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
