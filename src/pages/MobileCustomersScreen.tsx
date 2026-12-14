import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Customer, User } from '../types';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { BottomSheet } from '../components/mobile/BottomSheet';
import { ConfirmDeleteSheet } from '../components/common/ConfirmDeleteSheet';
import {
  Search,
  Plus,
  Phone,
  ChevronLeft,
  Users,
  Edit2,
  Trash2,
  UserCog,
  CheckCircle2,
} from 'lucide-react';

export const MobileCustomersScreen: React.FC = () => {
  const {
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    users,
    user: activeUser,
    addUser,
    updateUser,
    deleteUser,
    switchActiveUser,
    startCreateDocument,
    navigate,
  } = useApp();

  const [sectionTab, setSectionTab] = useState<'customers' | 'users'>('customers');
  const [searchQuery, setSearchQuery] = useState('');

  // Customer Form Sheet State (Create & Edit)
  const [isCustomerSheetOpen, setIsCustomerSheetOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [economicCode, setEconomicCode] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // User Form Sheet State (Create & Edit)
  const [isUserSheetOpen, setIsUserSheetOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [uName, setUName] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uRole, setURole] = useState('اپراتور فروش');

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'customer' | 'user';
    id: string;
    label: string;
  } | null>(null);

  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers;
    const q = searchQuery.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.companyName && c.companyName.toLowerCase().includes(q)) ||
        c.phone.includes(q) ||
        (c.nationalId && c.nationalId.includes(q))
    );
  }, [customers, searchQuery]);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.toLowerCase();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.phone.includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const openCreateCustomer = () => {
    setEditingCustomer(null);
    setName('');
    setCompanyName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setNationalId('');
    setEconomicCode('');
    setPostalCode('');
    setIsCustomerSheetOpen(true);
  };

  const openEditCustomer = (cust: Customer, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCustomer(cust);
    setName(cust.name || '');
    setCompanyName(cust.companyName || '');
    setPhone(cust.phone || '');
    setEmail(cust.email || '');
    setAddress(cust.address || '');
    setNationalId(cust.nationalId || '');
    setEconomicCode(cust.economicCode || '');
    setPostalCode(cust.postalCode || '');
    setIsCustomerSheetOpen(true);
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const payload = {
      name: name.trim(),
      companyName: companyName.trim() || undefined,
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      nationalId: nationalId.trim() || undefined,
      economicCode: economicCode.trim() || undefined,
      postalCode: postalCode.trim() || undefined,
      type: (companyName.trim() ? 'business' : 'individual') as 'business' | 'individual',
    };

    try {
      if (editingCustomer) {
        updateCustomer(editingCustomer.id, payload);
      } else {
        addCustomer({
          ...payload,
          createdAt: '۱۴۰۴/۰۱/۲۵',
        });
      }
      setIsCustomerSheetOpen(false);
    } catch {
      // toast already handled by AppContext
    }
  };

  const openCreateUser = () => {
    setEditingUser(null);
    setUName('');
    setUPhone('');
    setUEmail('');
    setURole('اپراتور فروش');
    setIsUserSheetOpen(true);
  };

  const openEditUser = (u: User, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingUser(u);
    setUName(u.name || '');
    setUPhone(u.phone || '');
    setUEmail(u.email || '');
    setURole(u.role || 'اپراتور فروش');
    setIsUserSheetOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uName.trim()) return;

    if (editingUser) {
      updateUser(editingUser.id, {
        name: uName.trim(),
        phone: uPhone.trim(),
        email: uEmail.trim(),
        role: uRole.trim() || 'اپراتور فروش',
      });
    } else {
      addUser({
        name: uName.trim(),
        phone: uPhone.trim(),
        email: uEmail.trim(),
        role: uRole.trim() || 'اپراتور فروش',
      });
    }

    setIsUserSheetOpen(false);
  };

  return (
    <div className="flex-1 p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-black text-slate-900">کاربران و مشتریان</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {sectionTab === 'customers'
              ? `${formatPersianNumber(customers.length)} مشتری ثبت شده`
              : `${formatPersianNumber(users.length)} کاربر سیستم`}
          </p>
        </div>

        <button
          onClick={sectionTab === 'customers' ? openCreateCustomer : openCreateUser}
          className="flex items-center gap-1 py-2 px-3.5 rounded-xl bg-[#7261DF] text-white font-bold text-xs hover:bg-[#6250D0] active:scale-95 shadow-sm transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{sectionTab === 'customers' ? 'مشتری جدید' : 'کاربر جدید'}</span>
        </button>
      </div>

      {/* Segmented Switch: Customers vs System Users */}
      <div className="flex items-center bg-[#EFEBF9] p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setSectionTab('customers')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            sectionTab === 'customers'
              ? 'bg-white text-[#5342B8] shadow-2xs'
              : 'text-[#6A608E] hover:text-[#241D42]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>مشتریان ({formatPersianNumber(customers.length)})</span>
        </button>
        <button
          type="button"
          onClick={() => setSectionTab('users')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            sectionTab === 'users'
              ? 'bg-white text-[#5342B8] shadow-2xs'
              : 'text-[#6A608E] hover:text-[#241D42]'
          }`}
        >
          <UserCog className="w-3.5 h-3.5" />
          <span>کاربران سیستم ({formatPersianNumber(users.length)})</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder={
            sectionTab === 'customers'
              ? 'جستجوی نام مشتری، شرکت، کد ملی یا تلفن...'
              : 'جستجوی نام کاربر، نقش یا شماره موبایل...'
          }
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-3 pr-9 py-2.5 rounded-2xl bg-white border border-[#E6E0F5] text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
      </div>

      {/* CUSTOMERS LIST */}
      {sectionTab === 'customers' &&
        (filteredCustomers.length > 0 ? (
          <div className="space-y-2.5">
            {filteredCustomers.map((cust) => (
              <div
                key={cust.id}
                onClick={() => navigate('customer-detail', { customerId: cust.id })}
                className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="overflow-hidden min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 truncate">{cust.name}</h3>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                      <span>{cust.type === 'business' ? 'حقوقی' : 'حقیقی'}</span>
                      {cust.companyName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{cust.companyName}</span>
                        </>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 mt-1 block" dir="ltr">
                      {cust.phone}
                    </span>
                  </div>

                  {/* CRUD Action Icons: Call, Edit, Delete */}
                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={`tel:${String(cust.phone || '').replace(/\D/g, '')}`}
                      onClick={(e) => e.stopPropagation()}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
                      title="تماس تلفنی"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={(e) => openEditCustomer(cust, e)}
                      className="w-8 h-8 rounded-xl bg-[#F4F0FC] hover:bg-[#ECE6FE] text-[#5B49C6] flex items-center justify-center transition-colors"
                      title="ویرایش مشتری"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget({ kind: 'customer', id: cust.id, label: cust.name });
                      }}
                      className="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors"
                      title="حذف مشتری"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Bottom stats & Quick Action */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                  <span className="text-slate-500">
                    خرید کل:{' '}
                    <strong className="font-mono text-slate-900">
                      {formatCurrency(cust.totalSpent || 0)}
                    </strong>
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startCreateDocument('invoice', cust.id);
                    }}
                    className="text-[#5342B8] font-bold hover:text-[#3A2B96] flex items-center gap-0.5"
                  >
                    <span>صدور فاکتور</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-14 bg-white rounded-3xl border border-[#ECE7F8] p-6 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F4F0FC] text-[#8B7AE8] mx-auto flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">مشتری یافت نشد</h3>
              <p className="text-xs text-slate-400 mt-1">
                مشتری مطابق با جستجوی شما وجود ندارد یا لیست خالی است
              </p>
            </div>
            <button
              onClick={openCreateCustomer}
              className="py-2.5 px-4 rounded-xl bg-[#7261DF] text-white font-bold text-xs hover:bg-[#6250D0] active:scale-95 transition-all inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>ثبت مشتری جدید</span>
            </button>
          </div>
        ))}

      {/* SYSTEM USERS LIST */}
      {sectionTab === 'users' &&
        (filteredUsers.length > 0 ? (
          <div className="space-y-2.5">
            {filteredUsers.map((u) => {
              const isActive = activeUser.id === u.id;
              return (
                <div
                  key={u.id}
                  onClick={() => switchActiveUser(u.id)}
                  className={`bg-white p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                    isActive
                      ? 'border-[#7261DF] bg-[#F5F2FF] shadow-2xs'
                      : 'border-[#ECE7F8] hover:border-[#C9BDEF]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                          isActive ? 'bg-[#7261DF] text-white' : 'bg-[#F4F0FC] text-[#5B49C6]'
                        }`}
                      >
                        {(u.name || 'ک').slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-xs font-bold text-slate-900 truncate">{u.name || 'کاربر'}</h3>
                          {isActive && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                          <span>{u.role}</span>
                          {u.phone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">{u.phone}</span>
                            </>
                          )}
                        </div>
                        {u.email && (
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                            {u.email}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => openEditUser(u, e)}
                        className="w-8 h-8 rounded-xl bg-[#F4F0FC] hover:bg-[#ECE6FE] text-[#5B49C6] flex items-center justify-center transition-colors"
                        title="ویرایش کاربر"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget({ kind: 'user', id: u.id, label: u.name });
                        }}
                        className="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors"
                        title="حذف کاربر"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-14 bg-white rounded-3xl border border-[#ECE7F8] p-6 space-y-3">
            <p className="text-xs text-slate-500">کاربری یافت نشد</p>
            <button
              onClick={openCreateUser}
              className="py-2.5 px-4 rounded-xl bg-[#7261DF] text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن کاربر جدید</span>
            </button>
          </div>
        ))}

      {/* Add / Edit Customer Bottom Sheet */}
      <BottomSheet
        isOpen={isCustomerSheetOpen}
        onClose={() => setIsCustomerSheetOpen(false)}
        title={editingCustomer ? 'ویرایش اطلاعات مشتری' : 'ثبت مشتری جدید'}
        subtitle="اطلاعات شخص یا شرکت خریدار را وارد نمایید"
      >
        <form onSubmit={handleSaveCustomer} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نام و نام خانوادگی خریدار *
            </label>
            <input
              type="text"
              required
              placeholder="مثال: علیرضا حسینی"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">شماره تماس *</label>
              <input
                type="tel"
                required
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">نام شرکت</label>
              <input
                type="text"
                placeholder="مثال: پارس سیستم"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد ملی / شناسه</label>
              <input
                type="text"
                placeholder="۰۰۱۲۳۴۵۶۷۸"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد اقتصادی</label>
              <input
                type="text"
                placeholder="۴۱۱..."
                value={economicCode}
                onChange={(e) => setEconomicCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
                dir="ltr"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد پستی</label>
              <input
                type="text"
                placeholder="۱۹۸۷۶۵۴۳۲۱"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ایمیل</label>
              <input
                type="email"
                placeholder="info@company.ir"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">نشانی خریدار</label>
            <input
              type="text"
              placeholder="تهران، خیابان..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7261DF] hover:bg-[#6250D0] text-white font-bold text-xs shadow-sm transition-all mt-3"
          >
            {editingCustomer ? 'ذخیره تغییرات مشتری' : 'ذخیره مشتری'}
          </button>
        </form>
      </BottomSheet>

      {/* Add / Edit System User Bottom Sheet */}
      <BottomSheet
        isOpen={isUserSheetOpen}
        onClose={() => setIsUserSheetOpen(false)}
        title={editingUser ? 'ویرایش کاربر سیستم' : 'افزودن کاربر جدید'}
        subtitle="مشخصات اپراتور یا مدیر فروش را وارد کنید"
      >
        <form onSubmit={handleSaveUser} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">نام و نام خانوادگی *</label>
            <input
              type="text"
              required
              placeholder="مثال: سارا محمدی"
              value={uName}
              onChange={(e) => setUName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">نقش / سمت</label>
              <input
                type="text"
                placeholder="مدیر فروش"
                value={uRole}
                onChange={(e) => setURole(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">شماره موبایل</label>
              <input
                type="tel"
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                value={uPhone}
                onChange={(e) => setUPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">ایمیل</label>
            <input
              type="email"
              placeholder="user@company.ir"
              value={uEmail}
              onChange={(e) => setUEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
              dir="ltr"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7261DF] hover:bg-[#6250D0] text-white font-bold text-xs shadow-sm transition-all mt-3"
          >
            {editingUser ? 'ذخیره تغییرات کاربر' : 'افزودن کاربر'}
          </button>
        </form>
      </BottomSheet>

      {/* In-App Delete Confirmation */}
      <ConfirmDeleteSheet
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteTarget.kind === 'customer') {
            deleteCustomer(deleteTarget.id);
          } else {
            deleteUser(deleteTarget.id);
          }
        }}
        title={deleteTarget?.kind === 'user' ? 'حذف کاربر سیستم' : 'حذف مشتری'}
        description={`آیا از حذف «${deleteTarget?.label || ''}» اطمینان دارید؟ این عملیات قابل بازگشت نیست.`}
      />
    </div>
  );
};
