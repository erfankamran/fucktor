import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Customer } from '../types';
import { formatCurrency } from '../data/mockData';
import { Modal } from '../components/common/Modal';
import {
  Users,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Building2,
  FileText,
  CreditCard,
  ArrowLeft,
  ChevronRight,
  UserCheck,
  Edit2,
  Trash2,
} from 'lucide-react';

export const CustomersPage: React.FC = () => {
  const {
    customers,
    invoices,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    toggleCustomerStatus,
    startCreateDocument,
    navigate,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState<Customer | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    email: '',
    phone: '',
    address: '',
    nationalId: '',
    economicCode: '',
    type: 'individual' as 'individual' | 'business',
    isActive: true,
    notes: '',
  });

  const openCreate = () => {
    setEditingCustomer(null);
    setFormData({
      name: '',
      companyName: '',
      email: '',
      phone: '',
      address: '',
      nationalId: '',
      economicCode: '',
      type: 'individual',
      isActive: true,
      notes: '',
    });
    setIsCustomerModalOpen(true);
  };

  const openEdit = (cust: Customer) => {
    setEditingCustomer(cust);
    setFormData({
      name: cust.name,
      companyName: cust.companyName || '',
      email: cust.email || '',
      phone: cust.phone,
      address: cust.address || '',
      nationalId: cust.nationalId || '',
      economicCode: cust.economicCode || '',
      type: cust.type,
      isActive: cust.isActive ?? true,
      notes: cust.notes || '',
    });
    setIsCustomerModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;

    try {
      if (editingCustomer) {
        updateCustomer(editingCustomer.id, formData);
      } else {
        addCustomer(formData);
      }
      setIsCustomerModalOpen(false);
    } catch {
      // toast shown by service/context
    }
  };

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.companyName && c.companyName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      c.phone.includes(searchQuery);

    const isAct = c.isActive !== false;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? isAct : !isAct);

    return matchesSearch && matchesStatus;
  });

  // Get customer specific invoices
  const getCustomerInvoices = (customerId: string) => {
    return invoices.filter((i) => i.customerId === customerId);
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            مشتریان و طرف‌های حساب
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            دفترچه مخاطبان، سوابق فاکتورها، مانده بدهی و حساب مشتریان
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>افزودن مشتری جدید</span>
        </button>
      </div>

      {/* Search and Status Filter */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو با نام مشتری، نام شرکت یا شماره تماس..."
            className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
        </div>

        <div className="flex items-center gap-1.5 shrink-0 bg-slate-100 p-1 rounded-xl text-xs">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            همه ({customers.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'active'
                ? 'bg-white text-emerald-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            فعال ({customers.filter((c) => c.isActive !== false).length})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'inactive'
                ? 'bg-white text-rose-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            غیرفعال ({customers.filter((c) => c.isActive === false).length})
          </button>
        </div>
      </div>

      {/* Grid of Customers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map((cust) => {
          const custInvoices = getCustomerInvoices(cust.id);
          const totalBought = custInvoices.reduce((a, b) => a + b.grandTotal, 0);
          const totalPaid = custInvoices.reduce((a, b) => a + (b.paidAmount || (b.status === 'paid' ? b.grandTotal : 0)), 0);
          const remainingDebt = Math.max(0, totalBought - totalPaid);
          const isAct = cust.isActive !== false;

          return (
            <div
              key={cust.id}
              className={`bg-white rounded-2xl border p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between ${
                isAct ? 'border-slate-200/80' : 'border-slate-200 bg-slate-50/40 opacity-75'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                      isAct ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'
                    }`}>
                      {cust.type === 'business' ? <Building2 className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-sm text-slate-900 leading-tight">
                          {cust.name}
                        </h3>
                        {!isAct && (
                          <span className="text-[10px] bg-rose-50 text-rose-600 px-1.5 py-0.2 rounded font-bold">
                            غیرفعال
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {cust.type === 'business' ? (cust.companyName || 'شخص حقوقی') : 'شخص حقیقی'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleCustomerStatus(cust.id)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-lg transition-colors ${
                        isAct
                          ? 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                      title={isAct ? 'غیرفعال‌سازی مشتری' : 'فعال‌سازی مشتری'}
                    >
                      {isAct ? 'غیرفعالسازی' : 'فعالسازی'}
                    </button>
                    <button
                      onClick={() => openEdit(cust)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                      title="ویرایش"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(cust.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Contact details */}
                <div className="space-y-1.5 text-xs text-slate-500 my-3">
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-mono">{cust.phone}</span>
                  </p>
                  {cust.email && (
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{cust.email}</span>
                    </p>
                  )}
                  {cust.address && (
                    <p className="flex items-start gap-2 line-clamp-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="truncate">{cust.address}</span>
                    </p>
                  )}
                </div>

                {/* Financial Summary */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">تعداد فاکتورها</span>
                    <span className="font-bold text-slate-800 font-mono">
                      {custInvoices.length} فقره
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">مانده بدهی</span>
                    <span
                      className={`font-bold font-mono ${
                        remainingDebt > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatCurrency(remainingDebt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => setSelectedCustomerDetail(cust)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  سوابق و فاکتورها
                </button>

                <button
                  onClick={() => navigate('create-invoice')}
                  className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1.5 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>صدور فاکتور</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer Detail Drawer / Modal */}
      {selectedCustomerDetail && (
        <Modal
          isOpen={!!selectedCustomerDetail}
          onClose={() => setSelectedCustomerDetail(null)}
          title={`پرونده مشتری: ${selectedCustomerDetail.name}`}
          subtitle={`فهرست فاکتورها و سوابق مالی`}
          maxWidth="lg"
        >
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1">
              <p>
                <strong>تلفن:</strong> {selectedCustomerDetail.phone}
              </p>
              <p>
                <strong>نشانی:</strong> {selectedCustomerDetail.address}
              </p>
              {selectedCustomerDetail.nationalId && (
                <p>
                  <strong>کد ملی / شناسه:</strong> {selectedCustomerDetail.nationalId}
                </p>
              )}
            </div>

            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              فاکتورهای صادر شده برای این مشتری
            </h4>

            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {getCustomerInvoices(selectedCustomerDetail.id).map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => {
                    setSelectedCustomerDetail(null);
                    navigate('invoice-detail', { invoiceId: inv.id });
                  }}
                  className="py-2.5 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg cursor-pointer"
                >
                  <div>
                    <span className="font-mono font-bold text-xs text-blue-600">
                      {inv.number}
                    </span>
                    <span className="text-[11px] text-slate-400 mr-2">تاریخ: {inv.issueDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs">
                      {formatCurrency(inv.grandTotal)}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        inv.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {inv.status === 'paid' ? 'تسویه' : 'پرداخت نشده'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t flex justify-end">
              <button
                onClick={() => {
                  setSelectedCustomerDetail(null);
                  navigate('create-invoice');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
              >
                صدور فاکتور جدید برای این مشتری
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Create / Edit Customer Modal */}
      <Modal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        title={editingCustomer ? 'ویرایش اطلاعات مشتری' : 'افزودن مشتری جدید'}
        subtitle="اطلاعات جهت ثبت در فاکتورهای رسمی و برقراری تماس"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">نوع مشتری</label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, type: e.target.value as 'individual' | 'business' }))
                }
                className="w-full px-3 py-2 rounded-xl border text-xs bg-white"
              >
                <option value="individual">حقیقی (فردی)</option>
                <option value="business">حقوقی (شرکتی / سازمان)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نام مشتری یا شرکت <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">شماره تماس</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ایمیل</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">نشانی</label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد ملی / شناسه ملی</label>
              <input
                type="text"
                value={formData.nationalId}
                onChange={(e) => setFormData((p) => ({ ...p, nationalId: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد اقتصادی</label>
              <input
                type="text"
                value={formData.economicCode}
                onChange={(e) => setFormData((p) => ({ ...p, economicCode: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCustomerModalOpen(false)}
              className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md"
            >
              {editingCustomer ? 'ذخیره تغییرات' : 'افزودن مشتری'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="حذف پرونده مشتری؟"
        subtitle="تایید حذف مشتری از سیستم"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            آیا از حذف این مشتری اطمینان دارید؟ توجه فرمایید فاکتورهای صادر شده قبلی به دلیل ماهیت تاریخی (Snapshot) بدون تغییر در آرشیو حفظ خواهند شد.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteConfirmId(null)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteConfirmId) {
                  deleteCustomer(deleteConfirmId);
                  setDeleteConfirmId(null);
                }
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
