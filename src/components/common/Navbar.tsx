import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Bell,
  Plus,
  Building2,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar: React.FC = () => {
  const {
    navigate,
    business,
    setIsGlobalSearchOpen,
    setIsOnboardingModalOpen,
    setIsAuthModalOpen,
  } = useApp();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const mockNotifications = [
    {
      id: 1,
      title: 'فاکتور مشاهده شد',
      desc: 'فروشگاه سپهر فاکتور INV-1022 را مشاهده کرد',
      time: '۱۰ دقیقه پیش',
      icon: CheckCircle2,
      color: 'text-purple-600 bg-purple-50',
    },
    {
      id: 2,
      title: 'سررسید پرداخت گذشته',
      desc: 'موعد پرداخت فاکتور INV-1021 مینا کریمی سپری شد',
      time: '۲ ساعت پیش',
      icon: AlertTriangle,
      color: 'text-rose-600 bg-rose-50',
    },
    {
      id: 3,
      title: 'دریافت موفق واریزی',
      desc: 'مبلغ ۱۴,۵۲۰,۰۰۰ ریال از شرکت آریا دریافت شد',
      time: 'دیروز',
      icon: FileText,
      color: 'text-emerald-600 bg-emerald-50',
    },
  ];

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between transition-all">
      {/* Search Bar / Brand on Mobile */}
      <div className="flex items-center gap-3 flex-1 max-w-lg">
        {/* Mobile Brand Logo */}
        <div
          onClick={() => navigate('dashboard')}
          className="md:hidden flex items-center gap-2 cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <FileText className="w-4 h-4 stroke-[2.2]" />
          </div>
          <span className="font-extrabold text-sm text-slate-900">فاکتورپرو</span>
        </div>

        {/* Global Search Button */}
        <button
          onClick={() => setIsGlobalSearchOpen(true)}
          className="w-full max-w-sm flex items-center justify-between px-3.5 py-2 bg-slate-100/80 hover:bg-slate-100 text-slate-500 rounded-xl border border-slate-200/60 text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">جستجو در فاکتورها، مشتریان و کالاها...</span>
          </div>
          <kbd className="hidden sm:inline-flex text-[10px] bg-white text-slate-400 font-mono px-1.5 py-0.5 rounded border border-slate-200 shadow-2xs">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Action icons & Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Date Display (Desktop) */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/60">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>فروردین ۱۴۰۴</span>
        </div>

        {/* Create Invoice Quick Button (Desktop & Tablet) */}
        <button
          onClick={() => navigate('create-invoice')}
          className="hidden sm:flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-all shadow-xs shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>فاکتور جدید</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors relative"
            title="اعلان‌ها"
            aria-label="اعلان‌ها"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>

          <AnimatePresence>
            {isNotificationsOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setIsNotificationsOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute left-0 mt-2 w-80 sm:w-88 bg-white rounded-2xl shadow-xl border border-slate-200 z-30 overflow-hidden"
                >
                  <div className="flex items-center justify-between p-3.5 border-b border-slate-100 bg-slate-50/50">
                    <span className="font-bold text-sm text-slate-900">اعلان‌ها و رویدادها</span>
                    <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                      ۳ پیام جدید
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {mockNotifications.map((n) => {
                      const Icon = n.icon;
                      return (
                        <div
                          key={n.id}
                          className="p-3 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer"
                        >
                          <div className={`p-2 rounded-lg shrink-0 ${n.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-800 leading-tight">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                              {n.desc}
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {n.time}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-2.5 border-t border-slate-100 text-center bg-slate-50/50">
                    <button
                      onClick={() => setIsNotificationsOpen(false)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      بستن
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Business Selector Pill */}
        <button
          onClick={() => setIsOnboardingModalOpen(true)}
          className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200/70"
          title="پروفایل کسب‌وکار"
        >
          <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
            <Building2 className="w-4 h-4" />
          </div>
          <span className="hidden sm:inline text-xs font-bold truncate max-w-[120px]">
            {business.name}
          </span>
        </button>
      </div>
    </header>
  );
};
