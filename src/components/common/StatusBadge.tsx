import React from 'react';
import { InvoiceStatus, QuotationStatus } from '../../types';
import { CheckCircle2, Clock, Eye, Send, AlertCircle, XCircle, FileText } from 'lucide-react';

interface StatusBadgeProps {
  status: InvoiceStatus | QuotationStatus | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'paid':
        return {
          label: 'پرداخت شده',
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
          dot: 'bg-emerald-500',
          icon: CheckCircle2,
        };
      case 'sent':
        return {
          label: 'ارسال شده',
          bg: 'bg-blue-50 text-blue-700 border-blue-200/80',
          dot: 'bg-blue-500',
          icon: Send,
        };
      case 'viewed':
        return {
          label: 'مشاهده شده',
          bg: 'bg-purple-50 text-purple-700 border-purple-200/80',
          dot: 'bg-purple-500',
          icon: Eye,
        };
      case 'draft':
        return {
          label: 'پیش‌نویس',
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          dot: 'bg-slate-400',
          icon: FileText,
        };
      case 'partial':
        return {
          label: 'پرداخت ناقص',
          bg: 'bg-amber-50 text-amber-700 border-amber-200/80',
          dot: 'bg-amber-500',
          icon: Clock,
        };
      case 'overdue':
        return {
          label: 'سررسید گذشته',
          bg: 'bg-rose-50 text-rose-700 border-rose-200/80',
          dot: 'bg-rose-500',
          icon: AlertCircle,
        };
      case 'cancelled':
        return {
          label: 'لغو شده',
          bg: 'bg-slate-100 text-slate-500 border-slate-300',
          dot: 'bg-slate-400',
          icon: XCircle,
        };
      // Quotation statuses
      case 'accepted':
        return {
          label: 'تایید شده',
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
          dot: 'bg-emerald-500',
          icon: CheckCircle2,
        };
      case 'rejected':
        return {
          label: 'رد شده',
          bg: 'bg-rose-50 text-rose-700 border-rose-200/80',
          dot: 'bg-rose-500',
          icon: XCircle,
        };
      case 'expired':
        return {
          label: 'منقضی شده',
          bg: 'bg-amber-50 text-amber-700 border-amber-200/80',
          dot: 'bg-amber-500',
          icon: AlertCircle,
        };
      default:
        return {
          label: status,
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          dot: 'bg-slate-400',
          icon: FileText,
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs sm:text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border transition-colors whitespace-nowrap shadow-xs ${
        config.bg
      } ${sizeClasses[size]}`}
    >
      {showIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span>{config.label}</span>
    </span>
  );
};
