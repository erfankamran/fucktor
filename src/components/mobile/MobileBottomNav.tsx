import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ActivePage } from '../../types';
import {
  Home,
  FileText,
  Users,
  Package,
  MoreHorizontal,
  FileCheck2,
  Wrench,
  Settings,
  PlusCircle,
  Landmark,
  ChevronLeft,
} from 'lucide-react';
import { BottomSheet } from './BottomSheet';

export const MobileBottomNav: React.FC = () => {
  const { activePage, navigate, invoices, quotations, startCreateDocument } = useApp();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const totalDocsCount = invoices.length + quotations.length;

  const navItems = [
    { id: 'home' as ActivePage, label: 'خانه', icon: Home },
    {
      id: 'invoices' as ActivePage,
      label: 'اسناد',
      icon: FileText,
      badge: totalDocsCount > 0 ? totalDocsCount : undefined,
    },
    { id: 'customers' as ActivePage, label: 'کاربران', icon: Users },
    { id: 'products' as ActivePage, label: 'کالا و خدمات', icon: Package },
  ];

  const isMoreActive =
    activePage === 'quotations' ||
    activePage === 'services' ||
    activePage === 'payment-accounts' ||
    activePage === 'settings';

  return (
    <>
      <nav className="shrink-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EDE8F8] px-2 py-1.5 shadow-[0_-4px_16px_rgba(91,73,198,0.05)]">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activePage === item.id ||
              (item.id === 'invoices' && activePage === 'invoice-detail') ||
              (item.id === 'customers' && activePage === 'customer-detail');

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-2xl relative transition-all active:scale-95 touch-manipulation min-h-[50px] ${
                  isActive ? 'text-[#5342B8] bg-[#F3EFFE]' : 'text-[#736996] hover:text-[#241D42]'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isActive ? 'scale-105 stroke-[2.4] text-[#5342B8]' : 'stroke-[1.8]'
                    }`}
                  />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -left-2.5 bg-[#7261DF] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[16px] text-center leading-none tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] mt-1 transition-all whitespace-nowrap ${
                    isActive ? 'font-black text-[#5342B8]' : 'font-medium text-[#736996]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Fifth item: سرویس‌ها (More) */}
          <button
            type="button"
            onClick={() => setIsMoreOpen(true)}
            className={`flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-2xl relative transition-all active:scale-95 touch-manipulation min-h-[50px] ${
              isMoreActive
                ? 'text-[#5342B8] bg-[#F3EFFE]'
                : 'text-[#736996] hover:text-[#241D42]'
            }`}
          >
            <MoreHorizontal className="w-5 h-5 stroke-[1.8]" />
            <span
              className={`text-[11px] mt-1 whitespace-nowrap ${
                isMoreActive ? 'font-black text-[#5342B8]' : 'font-medium text-[#736996]'
              }`}
            >
              سرویس‌ها
            </span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet for More Menu */}
      <BottomSheet
        isOpen={isMoreOpen}
        onClose={() => setIsMoreOpen(false)}
        title="سایر بخش‌ها و امکانات"
        subtitle="دسترسی سریع به ماژول‌های مالی و مدیریتی"
      >
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              setIsMoreOpen(false);
              navigate('quotations');
            }}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-[#FAF8FF] hover:bg-[#F3EFFE] border border-[#ECE7F8] transition-colors text-right"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#B8477D] flex items-center justify-center">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#241D42] block">فاکتورهای پیش‌فروش</span>
                <span className="text-[11px] text-[#6A608E] block">مدیریت و تبدیل پیش‌فاکتور به فروش</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-[#9B91C2]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsMoreOpen(false);
              navigate('services');
            }}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-[#FAF8FF] hover:bg-[#F3EFFE] border border-[#ECE7F8] transition-colors text-right"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F4E8FF] text-[#7A44BF] flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#241D42] block">مدیریت خدمات</span>
                <span className="text-[11px] text-[#6A608E] block">افزودن، ویرایش و حذف تعرفه خدمات</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-[#9B91C2]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsMoreOpen(false);
              navigate('payment-accounts');
            }}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-[#FAF8FF] hover:bg-[#F3EFFE] border border-[#ECE7F8] transition-colors text-right"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E4F7F0] text-[#1E8268] flex items-center justify-center">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#241D42] block">حساب‌ها و کارت‌های بانکی</span>
                <span className="text-[11px] text-[#6A608E] block">مدیریت شماره کارت و شبا جهت واریز</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-[#9B91C2]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsMoreOpen(false);
              navigate('settings');
            }}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-[#FAF8FF] hover:bg-[#F3EFFE] border border-[#ECE7F8] transition-colors text-right"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ECE6FE] text-[#5B49C6] flex items-center justify-center">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#241D42] block">تنظیمات، قالب، مهر و امضا</span>
                <span className="text-[11px] text-[#6A608E] block">انتخاب قالب عمودی/افقی و مشخصات فروشنده</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-[#9B91C2]" />
          </button>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setIsMoreOpen(false);
                startCreateDocument('quotation');
              }}
              className="w-full py-3 bg-[#7261DF] hover:bg-[#6250D0] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>صدور سریع فاکتور پیش‌فروش</span>
            </button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
};
