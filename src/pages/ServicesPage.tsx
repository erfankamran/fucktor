import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { Modal } from '../components/common/Modal';
import {
  Wrench,
  Plus,
  Search,
  Tag,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  FilePlus,
  AlertCircle,
  Clock,
} from 'lucide-react';

export const ServicesPage: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStatus,
    startCreateDocument,
  } = useApp();

  // Filter only services
  const services = products.filter((p) => p.type === 'service');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    unitPrice: 0,
    unit: 'ساعت',
    taxRate: 10,
    description: '',
    category: 'خدمات تخصصی',
    isActive: true,
  });

  const openCreate = () => {
    setEditingService(null);
    setFormData({
      name: '',
      unitPrice: 0,
      unit: 'ساعت',
      taxRate: 10,
      description: '',
      category: 'خدمات تخصصی',
      isActive: true,
    });
    setIsServiceModalOpen(true);
  };

  const openEdit = (service: Product) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      unitPrice: service.unitPrice,
      unit: service.unit || 'ساعت',
      taxRate: service.taxRate ?? 10,
      description: service.description || '',
      category: service.category || 'خدمات تخصصی',
      isActive: service.isActive ?? true,
    });
    setIsServiceModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingService) {
      updateProduct(editingService.id, {
        ...formData,
        unitPrice: Number(formData.unitPrice) || 0,
        taxRate: Number(formData.taxRate) || 0,
      });
    } else {
      addProduct({
        ...formData,
        type: 'service',
        unitPrice: Number(formData.unitPrice) || 0,
        taxRate: Number(formData.taxRate) || 0,
      });
    }
    setIsServiceModalOpen(false);
  };

  const filteredServices = services.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.description && s.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? s.isActive : !s.isActive);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Wrench className="w-6 h-6 text-purple-600" />
            <span>مدیریت خدمات</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            تعریف و تعرفه‌گذاری خدمات، مشاوره‌ها و پروژه‌ها جهت استفاده سریع در صدور فاکتور
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => startCreateDocument('invoice')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all"
          >
            <FilePlus className="w-4 h-4" />
            <span>صدور فاکتور با خدمات</span>
          </button>

          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>خدمت جدید</span>
          </button>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="جستجو در عنوان خدمت یا توضیحات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-9 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:border-purple-500 outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">وضعیت:</span>
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              همه ({services.length})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                statusFilter === 'active'
                  ? 'bg-white text-purple-700 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              فعال ({services.filter((s) => s.isActive).length})
            </button>
            <button
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                statusFilter === 'inactive'
                  ? 'bg-white text-rose-700 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              غیرفعال ({services.filter((s) => !s.isActive).length})
            </button>
          </div>
        </div>
      </div>

      {/* Services Table / Grid */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {filteredServices.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-3">
              <Wrench className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">هیچ خدمتی یافت نشد</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              خدمات ارائه شده توسط کسب‌وکار خود را برای تسریع در صدور صورتحساب ثبت نمایید.
            </p>
            <button
              onClick={openCreate}
              className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن نخستین خدمت</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200/80">
                <tr>
                  <th className="py-3.5 px-4">عنوان خدمت</th>
                  <th className="py-3.5 px-4">واحد</th>
                  <th className="py-3.5 px-4">نرخ / تعرفه پایه (ریال)</th>
                  <th className="py-3.5 px-4">درصد مالیات</th>
                  <th className="py-3.5 px-4">وضعیت</th>
                  <th className="py-3.5 px-4 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredServices.map((service) => (
                  <tr key={service.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                          <Wrench className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{service.name}</p>
                          {service.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {service.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{service.unit}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      {formatCurrency(service.unitPrice)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {service.taxRate ? `${formatPersianNumber(service.taxRate)}%` : 'بدون مالیات'}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => toggleProductStatus(service.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                          service.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                        title="برای تغییر وضعیت کلیک کنید"
                      >
                        {service.isActive ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            <span>فعال</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" />
                            <span>غیرفعال</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEdit(service)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="ویرایش خدمت"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => toggleProductStatus(service.id)}
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors text-[11px] font-bold px-2"
                          title={service.isActive ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                        >
                          {service.isActive ? 'غیرفعالسازی' : 'فعالسازی'}
                        </button>

                        <button
                          onClick={() => setDeleteConfirmId(service.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="حذف خدمت"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Service Modal */}
      <Modal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        title={editingService ? 'ویرایش اطلاعات خدمت' : 'تعریف خدمت جدید'}
        subtitle="اطلاعات خدمت و تعرفه را وارد کنید"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نام خدمت <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="مثلاً طراحی وب‌سایت، سرویس دوره‌ای، مشاوره فنی"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 font-medium focus:border-purple-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                تعرفه پایه (ریال) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                required
                value={formData.unitPrice || ''}
                onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:border-purple-500 outline-none text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">واحد محاسبه</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:border-purple-500 outline-none"
              >
                <option value="ساعت">ساعت</option>
                <option value="جلسه">جلسه</option>
                <option value="ماه">ماه</option>
                <option value="پروژه">پروژه</option>
                <option value="نفر">نفر</option>
                <option value="عدد">عدد</option>
                <option value="مترمربع">مترمربع</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">درصد مالیات ارزش افزوده</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.taxRate}
                onChange={(e) => setFormData({ ...formData, taxRate: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-900 focus:border-purple-500 outline-none text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">دسته‌بندی</label>
              <input
                type="text"
                placeholder="خدمات تخصصی، مشاوره، پشتیبانی"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:border-purple-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">توضیحات و دامنه خدمت</label>
            <textarea
              rows={2}
              placeholder="شرح جزئیات، شرایط پشتیبانی یا مدت زمان تحویل..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:border-purple-500 outline-none resize-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="service-active-toggle"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-slate-300"
            />
            <label htmlFor="service-active-toggle" className="text-xs font-medium text-slate-700 cursor-pointer">
              خدمت فعال است و در منوی صدور فاکتور نمایش داده شود
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsServiceModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-xs"
            >
              {editingService ? 'ذخیره تغییرات' : 'ثبت خدمت'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="حذف خدمت؟"
        subtitle="تایید حذف رکورد از سیستم"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5 text-amber-800 text-xs leading-relaxed">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
            <span>
              در صورتی که این خدمت در فاکتورهای پیشین استفاده شده باشد، برای حفظ یکپارچگی تاریخی فاکتورها پیشنهاد می‌شود به جای حذف دائم، از دکمه <strong>غیرفعالسازی</strong> استفاده فرمایید.
            </span>
          </div>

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
                  deleteProduct(deleteConfirmId);
                  setDeleteConfirmId(null);
                }
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl"
            >
              حذف
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
