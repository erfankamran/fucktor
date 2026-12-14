import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ActivePage } from '../../types';
import {
  LayoutDashboard,
  FileText,
  Users,
  Package,
  MoreHorizontal,
  Plus,
  FileCheck2,
  CreditCard,
  BarChart3,
  Settings,
  HelpCircle,
  X,
  Building2,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const MobileBottomNav: React.FC = () => {
  const { activePage, navigate, business, user, setIsAuthModalOpen, setIsOnboardingModalOpen } = useApp();
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);

  const navItems = [
    { id: 'dashboard' as ActivePage, label: 'خانه', icon: LayoutDashboard },
    { id: 'invoices' as ActivePage, label: 'فاکتورها', icon: FileText },
    // Center FAB will sit here
    { id: 'customers' as ActivePage, label: 'مشتریان', icon: Users },
    { id: 'products' as ActivePage, label: 'محصولات', icon: Package },
  ];

  const moreItems = [
    { id: 'quotations' as ActivePage, label: 'پیش‌فاکتورها', icon: FileCheck2, desc: 'صدور و تبدیل به فاکتور' },
    { id: 'payments' as ActivePage, label: 'پرداخت‌ها و تسویه‌ها', icon: CreditCard, desc: 'مدیریت واریزی‌ها' },
    { id: 'reports' as ActivePage, label: 'گزارش‌های مالی و فروش', icon: BarChart3, desc: 'تحلیل عملکرد کسب‌وکار' },
    { id: 'settings' as ActivePage, label: 'تنظیمات کسب‌وکار و قالب', icon: Settings, desc: 'قالب‌ها، مالیات و حساب' },
  ];

  return (
    <>
      {/* Bottom Nav Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-1.5 shadow-lg safe-area-bottom">
        <div className="flex items-center justify-around relative">
          {/* Home */}
          <button
            onClick={() => navigate('dashboard')}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors ${
              activePage === 'dashboard' ? 'text-blue-600 font-bold' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">خانه</span>
          </button>

          {/* Invoices */}
          <button
            onClick={() => navigate('invoices')}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors ${
              activePage === 'invoices' || activePage === 'invoice-detail' || activePage === 'edit-invoice'
                ? 'text-blue-600 font-bold'
                : 'text-slate-500'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">فاکتورها</span>
          </button>

          {/* Center Action FAB (+) */}
          <div className="relative -top-5">
            <button
              onClick={() => navigate('create-invoice')}
              className="w-13 h-13 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/35 active:scale-95 transition-transform border-4 border-slate-50"
              aria-label="ایجاد فاکتور جدید"
            >
              <Plus className="w-7 h-7 stroke-[2.5]" />
            </button>
          </div>

          {/* Customers */}
          <button
            onClick={() => navigate('customers')}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors ${
              activePage === 'customers' || activePage === 'customer-detail'
                ? 'text-blue-600 font-bold'
                : 'text-slate-500'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">مشتریان</span>
          </button>

          {/* More Menu */}
          <button
            onClick={() => setIsMoreSheetOpen(true)}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors ${
              isMoreSheetOpen || ['quotations', 'payments', 'reports', 'settings'].includes(activePage)
                ? 'text-blue-600 font-bold'
                : 'text-slate-500'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">بیشتر</span>
          </button>
        </div>
      </nav>

      {/* More Options Drawer Sheet */}
      <AnimatePresence>
        {isMoreSheetOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMoreSheetOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 240 }}
              className="relative bg-white rounded-t-3xl p-5 shadow-2xl z-10 max-h-[85vh] overflow-y-auto pb-10"
            >
              {/* Sheet Handle */}
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">سایر بخش‌ها و امکانات</h3>
                    <p className="text-xs text-slate-500">{business.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsMoreSheetOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-full bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Grid of options */}
              <div className="grid grid-cols-1 gap-2 mb-4">
                {moreItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigate(item.id);
                        setIsMoreSheetOpen(false);
                      }}
                      className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all text-right ${
                        isActive
                          ? 'bg-blue-50 border-blue-200 text-blue-900'
                          : 'bg-slate-50/70 border-slate-100 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 shadow-xs'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm text-slate-900">{item.label}</div>
                        <div className="text-xs text-slate-500 truncate">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}

                {/* Products option in more if needed */}
                <button
                  onClick={() => {
                    navigate('products');
                    setIsMoreSheetOpen(false);
                  }}
                  className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 text-right"
                >
                  <div className="w-10 h-10 rounded-xl bg-white text-slate-700 shadow-xs flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-slate-900">محصولات و انبار کالا</div>
                    <div className="text-xs text-slate-500">لیست کالاها و خدمات قابل صدور</div>
                  </div>
                </button>
              </div>

              {/* Business quick switch / Onboarding */}
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/60 mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{business.name}</p>
                    <p className="text-[10px] text-slate-500">حساب کاربری: {user.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsMoreSheetOpen(false);
                    setIsOnboardingModalOpen(true);
                  }}
                  className="text-xs font-semibold text-blue-600 bg-white px-2.5 py-1.5 rounded-lg border border-blue-200 shadow-2xs hover:bg-blue-50"
                >
                  ویرایش پروفایل
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
