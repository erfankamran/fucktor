import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { BottomSheet } from '../components/mobile/BottomSheet';
import { ConfirmDeleteSheet } from '../components/common/ConfirmDeleteSheet';
import {
  ChevronRight,
  Phone,
  MessageSquare,
  FilePlus,
  Trash2,
  Edit2,
} from 'lucide-react';

export const MobileCustomerDetailScreen: React.FC = () => {
  const {
    customers,
    selectedCustomerId,
    invoices,
    quotations,
    navigate,
    startCreateDocument,
    updateCustomer,
    deleteCustomer,
  } = useApp();

  const customer = customers.find((c) => c.id === selectedCustomerId);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [name, setName] = useState(customer?.name || '');
  const [companyName, setCompanyName] = useState(customer?.companyName || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [nationalId, setNationalId] = useState(customer?.nationalId || '');
  const [economicCode, setEconomicCode] = useState(customer?.economicCode || '');
  const [postalCode, setPostalCode] = useState(customer?.postalCode || '');
  const [address, setAddress] = useState(customer?.address || '');

  if (!customer) {
    return (
      <div className="flex-1 p-6 text-center space-y-3">
        <p className="text-xs text-slate-500">مشتری مورد نظر یافت نشد</p>
        <button
          onClick={() => navigate('customers')}
          className="text-xs font-bold text-slate-900 hover:underline"
        >
          بازگشت به فهرست مشتریان
        </button>
      </div>
    );
  }

  const openEdit = () => {
    setName(customer.name || '');
    setCompanyName(customer.companyName || '');
    setPhone(customer.phone || '');
    setNationalId(customer.nationalId || '');
    setEconomicCode(customer.economicCode || '');
    setPostalCode(customer.postalCode || '');
    setAddress(customer.address || '');
    setIsEditOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    updateCustomer(customer.id, {
      name: name.trim(),
      companyName: companyName.trim() || undefined,
      phone: phone.trim(),
      nationalId: nationalId.trim() || undefined,
      economicCode: economicCode.trim() || undefined,
      postalCode: postalCode.trim() || undefined,
      address: address.trim() || undefined,
      type: companyName.trim() ? 'business' : 'individual',
    });
    setIsEditOpen(false);
  };

  const customerDocs = [
    ...invoices.filter((inv) => inv.customerId === customer.id || inv.customer?.id === customer.id),
    ...quotations.filter((q) => q.customerId === customer.id || q.customer?.id === customer.id),
  ];

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-full pb-24">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => navigate('customers')}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-colors shrink-0"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
            <h2 className="text-sm font-bold text-slate-900 leading-tight truncate">
              {customer.name}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={openEdit}
              className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 hover:bg-amber-100 flex items-center justify-center transition-colors"
              title="ویرایش مشتری"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsDeleteOpen(true)}
              className="w-8 h-8 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 flex items-center justify-center transition-colors"
              title="حذف مشتری"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Screen Body */}
      <div className="p-4 space-y-4">
        {/* Customer Profile Card */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3.5">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-base font-black text-slate-900">{customer.name}</h1>
              <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                <span>{customer.type === 'business' ? 'حقوقی / شرکتی' : 'شخص حقیقی'}</span>
                {customer.companyName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{customer.companyName}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <a
                href={`tel:${String(customer.phone || '').replace(/\D/g, '')}`}
                className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 active:scale-95 flex items-center justify-center transition-colors"
                title="تماس تلفنی"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href={`sms:${String(customer.phone || '').replace(/\D/g, '')}`}
                className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95 flex items-center justify-center transition-colors"
                title="ارسال پیامک"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">تلفن تماس:</span>
              <span className="font-mono font-bold text-slate-800">{customer.phone}</span>
            </div>

            {customer.nationalId && (
              <div className="flex justify-between">
                <span className="text-slate-400">شناسه / کد ملی:</span>
                <span className="font-mono text-slate-800">{customer.nationalId}</span>
              </div>
            )}

            {customer.economicCode && (
              <div className="flex justify-between">
                <span className="text-slate-400">کد اقتصادی:</span>
                <span className="font-mono text-slate-800">{customer.economicCode}</span>
              </div>
            )}

            {customer.postalCode && (
              <div className="flex justify-between">
                <span className="text-slate-400">کد پستی:</span>
                <span className="font-mono text-slate-800">{customer.postalCode}</span>
              </div>
            )}

            {customer.address && (
              <div className="pt-1">
                <span className="text-slate-400 block mb-0.5">نشانی:</span>
                <p className="text-slate-700 leading-relaxed text-[11px]">{customer.address}</p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => startCreateDocument('invoice', customer.id)}
            className="py-3 px-3 rounded-2xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-95 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
          >
            <FilePlus className="w-4 h-4" />
            <span>فاکتور فروش جدید</span>
          </button>

          <button
            onClick={() => startCreateDocument('quotation', customer.id)}
            className="py-3 px-3 rounded-2xl bg-white border border-[#E2DCF2] hover:bg-[#F4F0FC] active:scale-95 text-[#5342B8] font-bold text-xs transition-all flex items-center justify-center gap-1.5"
          >
            <FilePlus className="w-4 h-4" />
            <span>پیش‌فروش جدید</span>
          </button>
        </div>

        {/* Customer Invoices History */}
        <div className="space-y-2.5 pt-2">
          <h3 className="text-xs font-bold text-slate-500">
            اسناد و فاکتورهای این مشتری ({formatPersianNumber(customerDocs.length)})
          </h3>

          {customerDocs.length > 0 ? (
            <div className="space-y-2">
              {customerDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => navigate('invoice-detail', { invoiceId: doc.id })}
                  className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {doc.number}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {doc.number.startsWith('QOT') || doc.number.startsWith('PRE')
                          ? 'پیش‌فروش'
                          : doc.status === 'paid'
                          ? 'پرداخت شده'
                          : 'فاکتور فروش'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">{doc.issueDate}</span>
                  </div>

                  <span className="font-mono text-xs font-black text-slate-900">
                    {formatCurrency(doc.grandTotal)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 text-center text-xs text-slate-400">
              هنوز فاکتوری برای این مشتری صادر نشده است
            </div>
          )}
        </div>
      </div>

      {/* Edit Sheet */}
      <BottomSheet
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="ویرایش مشخصات مشتری"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">نام خریدار *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">تلفن *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-left"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">نام شرکت</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد ملی</label>
              <input
                type="text"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-left"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد اقتصادی</label>
              <input
                type="text"
                value={economicCode}
                onChange={(e) => setEconomicCode(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-left"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد پستی</label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-left"
                dir="ltr"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">نشانی</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7261DF] hover:bg-[#6250D0] text-white font-bold text-xs shadow-sm transition-colors"
          >
            ذخیره تغییرات
          </button>
        </form>
      </BottomSheet>

      <ConfirmDeleteSheet
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteCustomer(customer.id);
          navigate('customers');
        }}
        title="حذف مشتری"
        description={`آیا از حذف مشتری «${customer.name}» اطمینان دارید؟`}
      />
    </div>
  );
};
