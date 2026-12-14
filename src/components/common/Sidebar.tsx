import React from 'react';
import { useApp } from '../../context/AppContext';
import { ActivePage } from '../../types';
import {
  Home,
  FileText,
  FileCheck2,
  Users,
  Package,
  Wrench,
  Settings,
  Plus,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activePage,
    navigate,
    isSidebarCollapsed,
    toggleSidebar,
    business,
    user,
    startCreateDocument,
  } = useApp();

  const mainNavItems = [
    { id: 'home' as ActivePage, label: 'خانه', icon: Home },
    { id: 'invoices' as ActivePage, label: 'فاکتورها', icon: FileText },
    { id: 'quotations' as ActivePage, label: 'پیش‌فاکتورها', icon: FileCheck2 },
    { id: 'customers' as ActivePage, label: 'مشتریان', icon: Users },
    { id: 'products' as ActivePage, label: 'محصولات', icon: Package },
    { id: 'services' as ActivePage, label: 'خدمات', icon: Wrench },
    { id: 'settings' as ActivePage, label: 'تنظیمات', icon: Settings },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col bg-white border-l border-slate-200/80 transition-all duration-300 z-30 shrink-0 h-screen sticky top-0 ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-18 flex items-center justify-between px-4 border-b border-slate-100">
        <div
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          {/* Logo icon matching uploaded design */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-blue-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform shrink-0">
            <FileText className="w-5 h-5 stroke-[2.2]" />
          </div>

          {!isSidebarCollapsed && (
            <div className="overflow-hidden">
              <span className="font-black text-lg text-slate-900 tracking-tight block">
                فاکتورپرو
              </span>
              <span className="text-[10px] text-blue-600 font-semibold block -mt-1">
                ساده، سریع، حرفه‌ای
              </span>
            </div>
          )}
        </div>

        <button
          onClick={toggleSidebar}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          title={isSidebarCollapsed ? 'باز کردن منو' : 'بستن منو'}
          aria-label="تغییر وضعیت نوار کناری"
        >
          {isSidebarCollapsed ? (
            <ChevronLeft className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Quick Action Button */}
      <div className="p-3">
        <button
          onClick={() => startCreateDocument('invoice')}
          className={`w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all shadow-md shadow-blue-600/20 active:scale-[0.98] ${
            isSidebarCollapsed ? 'p-3' : 'py-3 px-4'
          }`}
          title="ایجاد فاکتور جدید"
        >
          <Plus className="w-5 h-5 shrink-0" />
          {!isSidebarCollapsed && <span className="text-sm font-semibold">ایجاد فاکتور</span>}
        </button>
      </div>

      {/* Navigation items */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        <div className="text-[11px] font-bold text-slate-400 px-3 py-1 uppercase tracking-wider">
          {!isSidebarCollapsed ? 'منوی اصلی' : '•••'}
        </div>

        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activePage === item.id ||
            (item.id === 'invoices' && (activePage === 'invoice-detail' || activePage === 'create-invoice' || activePage === 'create-wizard')) ||
            (item.id === 'quotations' && activePage === 'create-quotation') ||
            (item.id === 'customers' && activePage === 'customer-detail');

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              } ${isSidebarCollapsed ? 'justify-center' : ''}`}
              title={item.label}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
              {!isSidebarCollapsed && <span>{item.label}</span>}
              {!isSidebarCollapsed && isActive && (
                <div className="mr-auto w-1.5 h-4 rounded-full bg-blue-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Pro Badge Card */}
      {!isSidebarCollapsed && (
        <div className="mx-3 mb-3 p-3.5 bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-2xl border border-blue-100">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1 rounded-md bg-blue-600 text-white">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-bold text-slate-800">نسخه حرفه‌ای فاکتورپرو</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            امکان صدور فاکتور نامحدود و اتصال به درگاه پرداخت
          </p>
        </div>
      )}

      {/* User / Business Profile Footer */}
      <div className="p-3 border-t border-slate-100">
        <div
          onClick={() => navigate('settings')}
          className={`flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors ${
            isSidebarCollapsed ? 'justify-center' : ''
          }`}
          title={user.name}
        >
          <div className="w-9 h-9 rounded-full bg-slate-200 border border-white shadow-xs overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-600 text-sm">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user.name.charAt(0)
            )}
          </div>

          {!isSidebarCollapsed && (
            <div className="overflow-hidden flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{business.name}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
