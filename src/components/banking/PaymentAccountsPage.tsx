import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PaymentAccount, PaymentAccountType } from '../../types';
import { PaymentAccountModal } from './PaymentAccountModal';
import { ConfirmDeleteSheet } from '../common/ConfirmDeleteSheet';
import {
  formatCardNumber,
  formatIban,
  toPersianDigits,
} from '../../data/iranianBanks';
import {
  Landmark,
  CreditCard,
  Plus,
  Search,
  Star,
  MoreVertical,
  Edit2,
  Trash2,
  Power,
  Copy,
  Check,
  Building2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const PaymentAccountsPage: React.FC = () => {
  const {
    paymentAccounts,
    addPaymentAccount,
    updatePaymentAccount,
    deletePaymentAccount,
    togglePaymentAccountStatus,
    setDefaultPaymentAccount,
    showToast,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<PaymentAccount | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'bank_account' | 'bank_card' | 'active'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PaymentAccount | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    showToast(`${label} در حافظه کپی شد.`, text, 'info');
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  const handleSaveAccount = (accountData: PaymentAccount) => {
    if (editingAccount) {
      updatePaymentAccount(accountData.id, accountData);
    } else {
      addPaymentAccount(accountData);
    }
    setEditingAccount(null);
  };

  const filteredAccounts = paymentAccounts.filter((account) => {
    // Tab filter
    if (activeFilter === 'bank_account' && account.type !== 'bank_account') return false;
    if (activeFilter === 'bank_card' && account.type !== 'bank_card') return false;
    if (activeFilter === 'active' && !account.isActive) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = account.title.toLowerCase().includes(q);
      const matchBank = account.bankName.toLowerCase().includes(q);
      const matchHolder = account.accountHolderName?.toLowerCase().includes(q) || false;
      const matchCard = account.cardNumber?.includes(q) || false;
      const matchAccount = account.accountNumber?.includes(q) || false;
      const matchIban = account.iban?.toLowerCase().includes(q) || false;
      return matchTitle || matchBank || matchHolder || matchCard || matchAccount || matchIban;
    }

    return true;
  });

  return (
    <div className="p-4 pb-24 space-y-4 animate-in fade-in duration-200" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#ECE7F8] shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-[#5342B8] mb-1">
            <Landmark className="w-4 h-4" />
            <span className="text-xs font-bold">مدیریت امور مالی</span>
          </div>
          <h1 className="text-lg font-black text-[#241D42]">
            حساب‌ها و کارت‌های بانکی
          </h1>
          <p className="text-xs sm:text-sm text-[#6A608E] mt-1">
            حساب‌ها و کارت‌های ذخیره‌شده جهت درج اطلاعات واریز در فاکتورها، پیش‌فاکتورها و تسویه‌حساب مشتریان
          </p>
        </div>

        <button
          onClick={() => {
            setEditingAccount(null);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#7261DF] hover:bg-[#6250D0] text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-[#7261DF]/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن حساب یا کارت جدید</span>
        </button>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-[#ECE7F8] shadow-xs">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeFilter === 'all'
                ? 'bg-[#F5F2FF] text-[#5342B8] border border-[#D3C7FA] shadow-xs'
                : 'text-[#6A608E] hover:bg-[#FAF8FF]'
            }`}
          >
            همه ({toPersianDigits(paymentAccounts.length)})
          </button>
          <button
            onClick={() => setActiveFilter('bank_account')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeFilter === 'bank_account'
                ? 'bg-[#F5F2FF] text-[#5342B8] border border-[#D3C7FA] shadow-xs'
                : 'text-[#6A608E] hover:bg-[#FAF8FF]'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>حساب‌های بانکی ({toPersianDigits(paymentAccounts.filter((a) => a.type === 'bank_account').length)})</span>
          </button>
          <button
            onClick={() => setActiveFilter('bank_card')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeFilter === 'bank_card'
                ? 'bg-[#F5F2FF] text-[#5342B8] border border-[#D3C7FA] shadow-xs'
                : 'text-[#6A608E] hover:bg-[#FAF8FF]'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>کارت‌های بانکی ({toPersianDigits(paymentAccounts.filter((a) => a.type === 'bank_card').length)})</span>
          </button>
          <button
            onClick={() => setActiveFilter('active')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeFilter === 'active'
                ? 'bg-[#E4F7F0] text-[#1E8268] border border-[#BFEAD9] shadow-xs'
                : 'text-[#6A608E] hover:bg-[#FAF8FF]'
            }`}
          >
            فعال‌ها ({toPersianDigits(paymentAccounts.filter((a) => a.isActive).length)})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو بر اساس نام، بانک، شماره کارت..."
            className="w-full pl-3 pr-9 py-2 bg-[#FAF8FF] border border-[#E6E0F5] rounded-xl text-xs text-[#241D42] placeholder-[#8B82AC] focus:bg-white focus:border-[#7261DF] outline-none transition-all"
          />
          <Search className="w-4 h-4 text-[#8B82AC] absolute right-3 top-2.5" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute left-2.5 top-2.5 text-[11px] text-[#6A608E] hover:text-[#241D42]"
            >
              پاکسازی
            </button>
          )}
        </div>
      </div>

      {/* Grid of Accounts */}
      {filteredAccounts.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-[#D7CEF0]">
          <div className="w-16 h-16 rounded-2xl bg-[#F4F0FC] text-[#5342B8] mx-auto flex items-center justify-center mb-3">
            <Landmark className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-[#241D42] text-sm mb-1">
            {searchQuery ? 'هیچ حسابی با این مشخصات یافت نشد' : 'هنوز حساب یا کارتی اضافه نکرده‌اید'}
          </h3>
          <p className="text-xs text-[#6A608E] max-w-sm mx-auto mb-4">
            با افزودن حساب‌های بانکی، مشتریان شما می‌توانند مبالغ فاکتور را مستقیم و دقیق به کارت یا شبای معتبر واریز کنند.
          </p>
          <button
            onClick={() => {
              setEditingAccount(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#7261DF] text-white rounded-xl text-xs font-bold hover:bg-[#6250D0] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن اولین حساب بانکی</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccounts.map((account) => {
            const isCard = account.type === 'bank_card';
            return (
              <div
                key={account.id}
                className={`relative bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
                  account.isDefault
                    ? 'border-[#7261DF] ring-2 ring-[#7261DF]/10'
                    : account.isActive
                    ? 'border-[#ECE7F8]'
                    : 'border-[#ECE7F8] opacity-60 bg-[#FAF8FF]'
                }`}
              >
                {/* Visual Top Bar / Card Header */}
                <div
                  className={`p-4 border-b flex items-start justify-between ${
                    isCard
                      ? 'bg-gradient-to-r from-[#F5F2FF] via-[#EFF7FD] to-[#FDF2F8] border-[#ECE7F8]'
                      : 'bg-[#FAF8FF] border-[#ECE7F8]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isCard
                          ? 'bg-[#7261DF] text-white shadow-xs'
                          : 'bg-[#4636A3] text-white shadow-xs'
                      }`}
                    >
                      {isCard ? (
                        <CreditCard className="w-5 h-5" />
                      ) : (
                        <Landmark className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-bold text-[#241D42] text-sm">
                          {account.title}
                        </h3>
                        {account.isDefault && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#FFF5DF] text-[#8E6114] text-[10px] font-bold">
                            <Star className="w-2.5 h-2.5 fill-[#C7851B] text-[#C7851B]" />
                            پیش‌فرض
                          </span>
                        )}
                        {!account.isActive && (
                          <span className="px-1.5 py-0.5 rounded-md bg-[#EFEBF9] text-[#6A608E] text-[10px] font-medium">
                            غیرفعال
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#6A608E] mt-0.5">
                        {account.bankName}
                      </p>
                    </div>
                  </div>

                  {/* Actions Dropdown / Quick Menu */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAccount(account);
                        setIsModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-[#6A608E] hover:text-[#5342B8] hover:bg-[#F4F0FC] transition-colors"
                      title="ویرایش"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(account)}
                      className="p-1.5 rounded-lg text-[#6A608E] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="حذف حساب"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-4 space-y-3 flex-1 text-xs">
                  {/* Account Holder */}
                  {account.accountHolderName && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-slate-400">صاحب {isCard ? 'کارت' : 'حساب'}:</span>
                      <span className="font-bold text-slate-800">
                        {account.accountHolderName}
                      </span>
                    </div>
                  )}

                  {/* Card Number if available */}
                  {account.cardNumber && (
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <CreditCard className="w-3 h-3 text-blue-500" />
                          شماره کارت
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(account.cardNumber!, 'شماره کارت')}
                          className="flex items-center gap-1 text-[10px] text-blue-600 hover:text-blue-700 font-bold"
                        >
                          {copiedField === 'شماره کارت' ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>کپی</span>
                        </button>
                      </div>
                      <div
                        className="font-mono text-sm font-bold text-slate-800 tracking-wider text-center pt-0.5"
                        dir="ltr"
                      >
                        {formatCardNumber(account.cardNumber)}
                      </div>
                    </div>
                  )}

                  {/* IBAN (Shaba) if available */}
                  {account.iban && (
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-emerald-500" />
                          شماره شبا (IBAN)
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(account.iban!, 'شماره شبا')}
                          className="flex items-center gap-1 text-[10px] text-blue-600 hover:text-blue-700 font-bold"
                        >
                          {copiedField === 'شماره شبا' ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>کپی</span>
                        </button>
                      </div>
                      <div
                        className="font-mono text-xs font-semibold text-slate-700 tracking-wide text-center pt-0.5 truncate"
                        dir="ltr"
                        title={account.iban}
                      >
                        {formatIban(account.iban)}
                      </div>
                    </div>
                  )}

                  {/* Account Number if available */}
                  {account.accountNumber && (
                    <div className="flex items-center justify-between py-1 border-t border-slate-100">
                      <span className="text-slate-400">شماره حساب:</span>
                      <div className="flex items-center gap-1.5 font-mono text-slate-800">
                        <span>{account.accountNumber}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(account.accountNumber!, 'شماره حساب')}
                          className="text-slate-400 hover:text-blue-600"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {account.notes && (
                    <p className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg italic">
                      {account.notes}
                    </p>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => togglePaymentAccountStatus(account.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      account.isActive
                        ? 'text-slate-600 hover:bg-slate-200/70'
                        : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    <span>{account.isActive ? 'غیرفعال‌سازی' : 'فعال‌سازی'}</span>
                  </button>

                  {!account.isDefault && account.isActive && (
                    <button
                      type="button"
                      onClick={() => setDefaultPaymentAccount(account.id)}
                      className="inline-flex items-center gap-1 text-[#5342B8] hover:text-[#3F328F] font-bold px-2 py-1 rounded-lg hover:bg-[#F4F0FC] transition-colors"
                    >
                      <Star className="w-3 h-3" />
                      <span>انتخاب به عنوان پیش‌فرض</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Account Modal */}
      <PaymentAccountModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAccount(null);
        }}
        onSave={handleSaveAccount}
        editingAccount={editingAccount}
      />

      {/* Delete Confirmation Sheet */}
      <ConfirmDeleteSheet
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deletePaymentAccount(deleteTarget.id);
          }
        }}
        title="حذف حساب یا کارت بانکی"
        description={
          deleteTarget
            ? `آیا از حذف «${deleteTarget.title}» (${deleteTarget.bankName}) اطمینان دارید؟ فاکتورهای قبلی اطلاعات واریز خود را حفظ خواهند کرد.`
            : ''
        }
        confirmLabel="حذف دائمی"
      />
    </div>
  );
};
