import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, FileText, Users, Package, ArrowLeft, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StatusBadge } from './StatusBadge';
import { formatCurrency } from '../../data/mockData';

export const GlobalSearch: React.FC = () => {
  const {
    isGlobalSearchOpen,
    setIsGlobalSearchOpen,
    invoices,
    customers,
    products,
    navigate,
  } = useApp();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(!isGlobalSearchOpen);
      }
      if (e.key === 'Escape' && isGlobalSearchOpen) {
        setIsGlobalSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGlobalSearchOpen, setIsGlobalSearchOpen]);

  useEffect(() => {
    if (isGlobalSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isGlobalSearchOpen]);

  if (!isGlobalSearchOpen) return null;

  const cleanQuery = query.trim().toLowerCase();

  const filteredInvoices = cleanQuery
    ? invoices.filter(
        (inv) =>
          inv.number.toLowerCase().includes(cleanQuery) ||
          inv.customer?.name.toLowerCase().includes(cleanQuery) ||
          inv.grandTotal.toString().includes(cleanQuery)
      )
    : invoices.slice(0, 3);

  const filteredCustomers = cleanQuery
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(cleanQuery) ||
          c.phone.includes(cleanQuery) ||
          c.companyName?.toLowerCase().includes(cleanQuery)
      )
    : customers.slice(0, 3);

  const filteredProducts = cleanQuery
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(cleanQuery) ||
          p.sku.toLowerCase().includes(cleanQuery)
      )
    : products.slice(0, 3);

  const hasResults =
    filteredInvoices.length > 0 ||
    filteredCustomers.length > 0 ||
    filteredProducts.length > 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsGlobalSearchOpen(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        />

        {/* Search Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10 flex flex-col max-h-[80vh]"
        >
          {/* Input Header */}
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 bg-slate-50/50">
            <Search className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در فاکتورها (INV-1024)، مشتریان، کالاها و خدمات..."
              className="flex-1 bg-transparent border-none outline-none text-sm sm:text-base text-slate-900 placeholder:text-slate-400 font-medium"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-2 py-1 rounded-md"
              >
                پاک کردن
              </button>
            )}
            <kbd className="hidden sm:inline-block text-[11px] bg-white border border-slate-200 rounded px-1.5 py-0.5 text-slate-400">
              ESC
            </kbd>
          </div>

          {/* Search Results */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* Quick action: Create */}
            <div className="flex items-center gap-2 pb-2">
              <button
                onClick={() => {
                  setIsGlobalSearchOpen(false);
                  navigate('create-invoice');
                }}
                className="flex items-center gap-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg border border-blue-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                ایجاد فاکتور جدید
              </button>
            </div>

            {/* Invoices */}
            {filteredInvoices.length > 0 && (
              <div>
                <div className="text-xs font-bold text-slate-400 mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>فاکتورها</span>
                </div>
                <div className="space-y-1">
                  {filteredInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      onClick={() => {
                        setIsGlobalSearchOpen(false);
                        navigate('invoice-detail', { invoiceId: inv.id });
                      }}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">
                          #
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                            {inv.number} - {inv.customer?.name}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            تاریخ: {inv.issueDate} • مبلغ: {formatCurrency(inv.grandTotal, inv.currency)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={inv.status} size="sm" />
                        <ArrowLeft className="w-4 h-4 text-slate-300 group-hover:text-slate-600 transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Customers */}
            {filteredCustomers.length > 0 && (
              <div>
                <div className="text-xs font-bold text-slate-400 mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>مشتریان</span>
                </div>
                <div className="space-y-1">
                  {filteredCustomers.map((cust) => (
                    <div
                      key={cust.id}
                      onClick={() => {
                        setIsGlobalSearchOpen(false);
                        navigate('customer-detail', { customerId: cust.id });
                      }}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
                          {cust.name.charAt(0)}
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                            {cust.name}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            تلفن: {cust.phone} • نوع: {cust.type === 'business' ? 'حقوقی' : 'حقیقی'}
                          </p>
                        </div>
                      </div>
                      <ArrowLeft className="w-4 h-4 text-slate-300 group-hover:text-slate-600 transition-colors shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Products */}
            {filteredProducts.length > 0 && (
              <div>
                <div className="text-xs font-bold text-slate-400 mb-2 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5" />
                  <span>محصولات و خدمات</span>
                </div>
                <div className="space-y-1">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setIsGlobalSearchOpen(false);
                        navigate('products');
                      }}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-xs font-bold shrink-0">
                          کد
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-bold text-slate-800 group-hover:text-amber-700 transition-colors">
                            {p.name}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            قیمت: {formatCurrency(p.unitPrice)} • شناسه: {p.sku}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500 shrink-0 font-medium">
                        {p.type === 'service' ? 'خدمت' : 'کالا'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!hasResults && (
              <div className="text-center py-10">
                <p className="text-sm font-semibold text-slate-700">نتیجه‌ای برای جستجوی شما یافت نشد</p>
                <p className="text-xs text-slate-400 mt-1">
                  لطفاً نام مشتری، شماره فاکتور یا عنوان کالا را مجدداً بررسی کنید.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
