import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Product, ProductType } from '../types';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { BottomSheet } from '../components/mobile/BottomSheet';
import { ConfirmDeleteSheet } from '../components/common/ConfirmDeleteSheet';
import {
  Search,
  Plus,
  Package,
  FilePlus,
  Trash2,
  Edit2,
} from 'lucide-react';

interface MobileProductsScreenProps {
  initialFilter?: 'all' | 'product' | 'service';
}

export const MobileProductsScreen: React.FC<MobileProductsScreenProps> = ({
  initialFilter = 'all',
}) => {
  const { products, addProduct, updateProduct, deleteProduct, startCreateDocument } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'product' | 'service'>(initialFilter);
  const [isProductSheetOpen, setIsProductSheetOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  useEffect(() => {
    setFilterType(initialFilter);
  }, [initialFilter]);

  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState<ProductType>('product');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState('عدد');
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(10);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');

  const filteredProducts = useMemo(() => {
    let list = products;
    if (filterType !== 'all') {
      list = list.filter((p) => p.type === filterType);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q)) ||
          (p.category && p.category.includes(q))
      );
    }
    return list;
  }, [products, filterType, searchQuery]);

  const openCreate = () => {
    const defaultType: ProductType = filterType === 'service' ? 'service' : 'product';
    setEditingProduct(null);
    setName('');
    setType(defaultType);
    setSku('');
    setUnit(defaultType === 'service' ? 'ساعت' : 'عدد');
    setUnitPrice(0);
    setTaxRate(10);
    setDescription('');
    setCategory('');
    setIsProductSheetOpen(true);
  };

  const openEdit = (prod: Product) => {
    setEditingProduct(prod);
    setName(prod.name);
    setType(prod.type);
    setSku(prod.sku || '');
    setUnit(prod.unit || 'عدد');
    setUnitPrice(prod.unitPrice || 0);
    setTaxRate(prod.taxRate ?? 10);
    setDescription(prod.description || '');
    setCategory(prod.category || '');
    setIsProductSheetOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const safePrice = Math.max(0, Number(unitPrice) || 0);
    const safeTax = Math.max(0, Math.min(100, Number(taxRate) || 0));
    if (!name.trim()) return;

    try {
      if (editingProduct) {
        updateProduct(editingProduct.id, {
          name: name.trim(),
          type,
          sku: sku.trim() || editingProduct.sku,
          unit: unit.trim() || 'عدد',
          unitPrice: safePrice,
          taxRate: safeTax,
          description: description.trim(),
          category: category.trim() || (type === 'service' ? 'خدمات تخصصی' : 'عمومی'),
        });
      } else {
        addProduct({
          name: name.trim(),
          type,
          sku: sku.trim() || `${type === 'service' ? 'SRV' : 'PRD'}-${Math.floor(100 + Math.random() * 900)}`,
          unit: unit.trim() || (type === 'service' ? 'ساعت' : 'عدد'),
          unitPrice: safePrice,
          taxRate: safeTax,
          description: description.trim(),
          category: category.trim() || (type === 'service' ? 'خدمات تخصصی' : 'عمومی'),
          isActive: true,
        });
      }

      setIsProductSheetOpen(false);
    } catch {
      // toast already handled by AppContext
    }
  };

  return (
    <div className="flex-1 p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-black text-slate-900">
            {filterType === 'service' ? 'مدیریت خدمات' : 'محصولات و خدمات'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {formatPersianNumber(filteredProducts.length)} مورد ثبت شده
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-1 py-2 px-3.5 rounded-xl bg-[#7261DF] text-white font-bold text-xs hover:bg-[#6250D0] active:scale-95 shadow-sm transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{filterType === 'service' ? 'خدمت جدید' : 'مورد جدید'}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center bg-[#EFEBF9] p-1 rounded-2xl">
        {[
          { id: 'all' as const, label: 'همه' },
          { id: 'product' as const, label: 'کالاها' },
          { id: 'service' as const, label: 'خدمات' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterType(tab.id)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              filterType === tab.id
                ? 'bg-white text-[#5342B8] shadow-2xs'
                : 'text-[#6A608E] hover:text-[#241D42]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="جستجوی کالا، خدمت یا کد کالا..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-3 pr-9 py-2.5 rounded-2xl bg-white border border-[#E6E0F5] text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
      </div>

      {/* Product & Service List */}
      {filteredProducts.length > 0 ? (
        <div className="space-y-2.5">
          {filteredProducts.map((prod) => (
            <div
              key={prod.id}
              onClick={() => openEdit(prod)}
              className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2.5 hover:border-slate-400 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="overflow-hidden min-w-0">
                  <h3 className="text-xs font-bold text-slate-900 truncate">{prod.name}</h3>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-0.5">
                    <span className={prod.type === 'service' ? 'text-amber-700 font-bold' : 'text-blue-700 font-bold'}>
                      {prod.type === 'service' ? 'خدمت' : 'کالا'}
                    </span>
                    {prod.sku && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{prod.sku}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>واحد: {prod.unit || 'عدد'}</span>
                    {prod.category && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{prod.category}</span>
                      </>
                    )}
                  </div>
                  {prod.description && (
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-1">
                      {prod.description}
                    </p>
                  )}
                </div>

                <div className="text-left shrink-0 flex flex-col items-end gap-1.5">
                  <span className="font-mono font-black text-xs text-slate-900">
                    {formatCurrency(prod.unitPrice)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(prod);
                      }}
                      className="w-7 h-7 rounded-lg bg-[#F4F0FC] text-[#5B49C6] hover:bg-[#ECE6FE] flex items-center justify-center transition-colors"
                      title="ویرایش"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(prod);
                      }}
                      className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono">
                  مالیات: {formatPersianNumber(prod.taxRate)}٪
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startCreateDocument('invoice');
                  }}
                  className="text-xs text-[#5342B8] font-bold hover:text-[#3A2B96] flex items-center gap-1"
                >
                  <FilePlus className="w-3.5 h-3.5" />
                  <span>صدور فاکتور</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-14 bg-white rounded-3xl border border-[#ECE7F8] p-6 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F4F0FC] text-[#8B7AE8] mx-auto flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">موردی یافت نشد</h3>
            <p className="text-xs text-slate-400 mt-1">
              کالا یا خدمتی با مشخصات وارد شده موجود نیست
            </p>
          </div>
          <button
            onClick={openCreate}
            className="py-2.5 px-4 rounded-xl bg-[#7261DF] text-white font-bold text-xs hover:bg-[#6250D0] active:scale-95 transition-all inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>تعریف مورد جدید</span>
          </button>
        </div>
      )}

      {/* Create / Edit Product & Service Bottom Sheet */}
      <BottomSheet
        isOpen={isProductSheetOpen}
        onClose={() => setIsProductSheetOpen(false)}
        title={editingProduct ? 'ویرایش کالا / خدمت' : 'تعریف محصول یا خدمت جدید'}
        subtitle="مشخصات و قیمت واحد را وارد نمایید"
      >
        <form onSubmit={handleSaveProduct} className="space-y-3">
          <div className="flex items-center bg-[#EFEBF9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setType('product');
                if (unit === 'ساعت' || unit === 'دوره') setUnit('عدد');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                type === 'product' ? 'bg-white text-[#5342B8] shadow-2xs' : 'text-[#6A608E]'
              }`}
            >
              کالای فیزیکی
            </button>
            <button
              type="button"
              onClick={() => {
                setType('service');
                if (unit === 'عدد') setUnit('ساعت');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                type === 'service' ? 'bg-white text-[#5342B8] shadow-2xs' : 'text-[#6A608E]'
              }`}
            >
              خدمات یا اجرت
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              عنوان کالا یا خدمت *
            </label>
            <input
              type="text"
              required
              placeholder="مثال: طراحی وب‌سایت شرکتی"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                قیمت واحد (ریال) *
              </label>
              <input
                type="number"
                min={0}
                required
                placeholder="۵۰۰۰۰۰"
                value={unitPrice || ''}
                onChange={(e) => setUnitPrice(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">واحد سنجش</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="عدد، متر، ساعت..."
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد / SKU</label>
              <input
                type="text"
                placeholder="SRV-01"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">دسته‌بندی</label>
              <input
                type="text"
                placeholder="خدمات فنی"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">مالیات (٪)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={taxRate}
                onChange={(e) => setTaxRate(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                className="w-full px-2.5 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono text-center focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">توضیحات تکمیلی</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="جزئیات فنی یا شرایط تحویل..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7261DF] hover:bg-[#6250D0] text-white font-bold text-xs shadow-sm transition-all mt-3"
          >
            {editingProduct ? 'ذخیره تغییرات' : 'ذخیره کالا / خدمت'}
          </button>
        </form>
      </BottomSheet>

      <ConfirmDeleteSheet
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProduct(deleteTarget.id);
        }}
        title={deleteTarget?.type === 'service' ? 'حذف خدمت' : 'حذف محصول'}
        description={`آیا از حذف «${deleteTarget?.name || ''}» اطمینان دارید؟`}
      />
    </div>
  );
};
