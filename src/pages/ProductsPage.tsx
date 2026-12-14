import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { Modal } from '../components/common/Modal';
import {
  Package,
  Plus,
  Search,
  Tag,
  Boxes,
  Edit2,
  Trash2,
  FilePlus,
  Percent,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStatus,
    startCreateDocument,
    showToast,
  } = useApp();

  // Show products (and all catalog items)
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'عمومی',
    unitPrice: 0,
    unit: 'عدد',
    taxRate: 10,
    stock: 10,
    description: '',
    type: 'product' as 'product' | 'service',
    isActive: true,
  });

  const openCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      sku: `PRD-${Math.floor(100 + Math.random() * 900)}`,
      category: 'عمومی',
      unitPrice: 0,
      unit: 'عدد',
      taxRate: 10,
      stock: 10,
      description: '',
      type: 'product',
      isActive: true,
    });
    setIsProductModalOpen(true);
  };

  const openEdit = (prod: Product) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      sku: prod.sku,
      category: prod.category || 'عمومی',
      unitPrice: prod.unitPrice,
      unit: prod.unit,
      taxRate: prod.taxRate,
      stock: prod.stock || 0,
      description: prod.description || '',
      type: prod.type || 'product',
      isActive: prod.isActive ?? true,
    });
    setIsProductModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        ...formData,
        unitPrice: Number(formData.unitPrice) || 0,
        taxRate: Number(formData.taxRate) || 0,
        stock: Number(formData.stock) || 0,
      });
    } else {
      addProduct({
        ...formData,
        unitPrice: Number(formData.unitPrice) || 0,
        taxRate: Number(formData.taxRate) || 0,
        stock: Number(formData.stock) || 0,
      });
    }
    setIsProductModalOpen(false);
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()));

    const isAct = p.isActive !== false;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? isAct : !isAct);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-600" />
            <span>مدیریت کالاها</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            تعریف کالاها، قیمت واحد، درصد مالیات و درج خودکار در فاکتورها
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>کالای جدید</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو با نام کالا، کد محصول (SKU) یا دسته‌بندی..."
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
            همه ({products.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'active'
                ? 'bg-white text-emerald-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            فعال ({products.filter((p) => p.isActive !== false).length})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'inactive'
                ? 'bg-white text-rose-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            غیرفعال ({products.filter((p) => p.isActive === false).length})
          </button>
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((prod) => {
          const isAct = prod.isActive !== false;
          return (
            <div
              key={prod.id}
              className={`bg-white rounded-2xl border p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between ${
                isAct ? 'border-slate-200/80' : 'border-slate-200 bg-slate-50/40 opacity-75'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                      {prod.sku}
                    </span>
                    {!isAct && (
                      <span className="text-[10px] bg-rose-50 text-rose-600 px-1.5 py-0.2 rounded font-bold">
                        غیرفعال
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleProductStatus(prod.id)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-lg transition-colors ${
                        isAct
                          ? 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                      title={isAct ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                    >
                      {isAct ? 'غیرفعالسازی' : 'فعالسازی'}
                    </button>
                    <button
                      onClick={() => openEdit(prod)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                      title="ویرایش"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(prod.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mb-1">{prod.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                  {prod.description || 'بدون توضیحات تکمیلی'}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">قیمت واحد (ریال):</span>
                  <span className="font-black text-sm text-slate-900 font-mono">
                    {formatCurrency(prod.unitPrice)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>واحد: {prod.unit}</span>
                  <span>مالیات: {prod.taxRate}٪</span>
                  {prod.stock !== undefined && (
                    <span className={prod.stock < 5 ? 'text-amber-600 font-bold' : ''}>
                      موجودی: {formatPersianNumber(prod.stock)}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => startCreateDocument('invoice')}
                  className="w-full py-2 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <FilePlus className="w-3.5 h-3.5" />
                  <span>صدور فاکتور با این کالا</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        title={editingProduct ? 'ویرایش اطلاعات کالا' : 'افزودن کالای جدید'}
        subtitle="اقلام ذخیره شده در فرم صدور فاکتور قابل انتخاب و تکمیل خودکار خواهند بود"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              عنوان کالا <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              placeholder="مثلاً لپ‌تاپ لنوو مدل ThinkPad"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد کالا (SKU)</label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData((p) => ({ ...p, sku: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">دسته‌بندی</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                placeholder="الکترونیک، پوشاک، مواد مصرفی"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                قیمت واحد (ریال) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                required
                value={formData.unitPrice || ''}
                onChange={(e) => setFormData((p) => ({ ...p, unitPrice: Number(e.target.value) || 0 }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold outline-none focus:border-blue-500 text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">واحد سنجش</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData((p) => ({ ...p, unit: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-blue-500"
              >
                <option value="عدد">عدد</option>
                <option value="کیلوگرم">کیلوگرم</option>
                <option value="متر">متر</option>
                <option value="بسته">بسته</option>
                <option value="کارتن">کارتن</option>
                <option value="دستگاه">دستگاه</option>
                <option value="لیتر">لیتر</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                درصد مالیات ارزش افزوده (٪)
              </label>
              <select
                value={formData.taxRate}
                onChange={(e) => setFormData((p) => ({ ...p, taxRate: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-blue-500"
              >
                <option value="0">معاف از مالیات (۰٪)</option>
                <option value="10">۱۰٪ استاندارد ارزش افزوده</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">موجودی انبار</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData((p) => ({ ...p, stock: Number(e.target.value) || 0 }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">توضیحات</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              placeholder="مشخصات فنی یا یادداشت برای فاکتور..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500 resize-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="prod-active-toggle"
              checked={formData.isActive}
              onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
            />
            <label htmlFor="prod-active-toggle" className="text-xs font-medium text-slate-700 cursor-pointer">
              کالا فعال است و در فاکتور قابل انتخاب است
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsProductModalOpen(false)}
              className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md"
            >
              {editingProduct ? 'ذخیره تغییرات' : 'ثبت کالا'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="حذف کالا؟"
        subtitle="تایید حذف کالا از فهرست"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5 text-amber-800 text-xs leading-relaxed">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
            <span>
              در صورتی که این کالا در فاکتورهای پیشین استفاده شده باشد، برای حفظ سوابق تاریخی فاکتورها پیشنهاد می‌شود از دکمه <strong>غیرفعالسازی</strong> استفاده کنید.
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
