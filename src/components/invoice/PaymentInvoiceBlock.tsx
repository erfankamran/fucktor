import React from 'react';
import { Invoice, Quotation, BusinessProfile } from '../../types';
import { formatCardNumber, formatIban } from '../../data/iranianBanks';

interface PaymentInvoiceBlockProps {
  invoice: Invoice | Quotation;
  business: BusinessProfile;
  layout?: 'default' | 'formal' | 'horizontal' | 'minimal';
  className?: string;
}

export const PaymentInvoiceBlock: React.FC<PaymentInvoiceBlockProps> = ({
  invoice,
  business,
  layout = 'default',
  className = '',
}) => {
  // If explicitly hidden by user on this invoice, do not render in the print / PDF view
  if (invoice.showPaymentInfo === false) {
    return null;
  }

  const snap = invoice.paymentSnapshot;

  // 1. Snapshot is available (Historical integrity guaranteed)
  if (snap) {
    const isCard = snap.type === 'bank_card';
    const bankDisplay = snap.bankName || 'بانک';
    const holderDisplay = snap.accountHolderName;

    if (layout === 'minimal') {
      return (
        <div className={`text-[10px] text-slate-500 space-y-0.5 ${className}`}>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">واریز وجه:</span>
            <span>{bankDisplay} ({snap.title})</span>
            {holderDisplay && <span>• به نام {holderDisplay}</span>}
          </div>
          <div className="font-mono text-slate-700 flex flex-wrap gap-x-3" dir="ltr">
            {snap.cardNumber && <span>CARD: {formatCardNumber(snap.cardNumber)}</span>}
            {snap.iban && <span>IBAN: {formatIban(snap.iban)}</span>}
            {snap.accountNumber && <span>ACC: {snap.accountNumber}</span>}
          </div>
        </div>
      );
    }

    if (layout === 'formal') {
      return (
        <div className={`border border-slate-400 p-2.5 rounded-lg bg-slate-50/80 text-[10px] space-y-1 ${className}`}>
          <div className="flex items-center justify-between border-b border-slate-300 pb-1 font-bold text-slate-900">
            <span>اطلاعات واریز وجه ({snap.title})</span>
            <span>{bankDisplay}</span>
          </div>
          {holderDisplay && (
            <p className="text-slate-700">
              نام صاحب {isCard ? 'کارت' : 'حساب'}: <strong>{holderDisplay}</strong>
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 text-slate-800">
            {snap.cardNumber && (
              <div>
                <span>شماره کارت: </span>
                <span className="font-mono font-bold" dir="ltr">{formatCardNumber(snap.cardNumber)}</span>
              </div>
            )}
            {snap.iban && (
              <div>
                <span>شماره شبا: </span>
                <span className="font-mono font-bold" dir="ltr">{formatIban(snap.iban)}</span>
              </div>
            )}
            {snap.accountNumber && (
              <div>
                <span>شماره حساب: </span>
                <span className="font-mono font-bold" dir="ltr">{snap.accountNumber}</span>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (layout === 'horizontal') {
      return (
        <div className={`bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] flex flex-wrap items-center justify-between gap-2 ${className}`}>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">واریز:</span>
            <span className="text-slate-700">{bankDisplay} ({snap.title})</span>
            {holderDisplay && <span className="text-slate-500">| به نام {holderDisplay}</span>}
          </div>
          <div className="font-mono text-slate-800 flex items-center gap-3 text-left" dir="ltr">
            {snap.cardNumber && <span>کارت: <strong className="font-bold">{formatCardNumber(snap.cardNumber)}</strong></span>}
            {snap.iban && <span>شبا: <strong className="font-bold">{formatIban(snap.iban)}</strong></span>}
            {snap.accountNumber && <span>حساب: <strong className="font-bold">{snap.accountNumber}</strong></span>}
          </div>
        </div>
      );
    }

    // Default card layout
    return (
      <div className={`bg-slate-50/90 p-2.5 rounded-xl border border-slate-200 text-[10px] space-y-1.5 ${className}`}>
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-1">
          <span className="font-bold text-slate-800">
            اطلاعات حساب واریز وجه ({snap.title})
          </span>
          <span className="text-blue-700 font-bold">{bankDisplay}</span>
        </div>
        {holderDisplay && (
          <p className="text-slate-600">
            صاحب {isCard ? 'کارت' : 'حساب'}: <strong className="text-slate-800">{holderDisplay}</strong>
          </p>
        )}
        <div className="space-y-0.5 text-slate-700">
          {snap.cardNumber && (
            <div className="flex items-center justify-between">
              <span>شماره کارت بانکی:</span>
              <span className="font-mono font-bold text-slate-900 tracking-wider text-[11px]" dir="ltr">
                {formatCardNumber(snap.cardNumber)}
              </span>
            </div>
          )}
          {snap.iban && (
            <div className="flex items-center justify-between">
              <span>شماره شبا (IBAN):</span>
              <span className="font-mono font-bold text-slate-900 tracking-wide" dir="ltr">
                {formatIban(snap.iban)}
              </span>
            </div>
          )}
          {snap.accountNumber && (
            <div className="flex items-center justify-between">
              <span>شماره حساب:</span>
              <span className="font-mono font-bold text-slate-900" dir="ltr">
                {snap.accountNumber}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. Legacy fallback to business bank details
  const hasBusinessBank = Boolean(business.bankName || business.cardNumber || business.shabaNumber);
  if (!hasBusinessBank) {
    return null;
  }

  if (layout === 'formal') {
    return (
      <div className={`border border-slate-400 p-2 rounded bg-slate-50 text-[10px] space-y-0.5 ${className}`}>
        <p className="font-bold text-slate-900">اطلاعات حساب بانکی واریز:</p>
        <p>بانک: {business.bankName || 'ملت'} {business.accountHolder ? `به نام ${business.accountHolder}` : ''}</p>
        <div className="flex flex-wrap gap-x-4">
          {business.cardNumber && (
            <span>شماره کارت: <strong className="font-mono" dir="ltr">{formatCardNumber(business.cardNumber)}</strong></span>
          )}
          {business.shabaNumber && (
            <span>شماره شبا: <strong className="font-mono" dir="ltr">{formatIban(business.shabaNumber)}</strong></span>
          )}
        </div>
      </div>
    );
  }

  if (layout === 'horizontal') {
    return (
      <div className={`bg-slate-50 p-2 rounded-xl border border-slate-200 text-[11px] flex items-center justify-between ${className}`}>
        <span>واریز: {business.bankName || 'بانک ملت'}</span>
        <div className="font-mono font-bold flex gap-3" dir="ltr">
          {business.cardNumber && <span>کارت: {formatCardNumber(business.cardNumber)}</span>}
          {business.shabaNumber && <span>شبا: {formatIban(business.shabaNumber)}</span>}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-slate-50 p-2 rounded-lg border border-slate-200 text-[10px] space-y-1 ${className}`}>
      <span className="font-bold block text-slate-800">حساب واریز وجه:</span>
      <span>
        {business.bankName || 'بانک ملت'}
        {business.cardNumber && (
          <> - کارت: <strong className="font-mono" dir="ltr">{formatCardNumber(business.cardNumber)}</strong></>
        )}
        {business.shabaNumber && (
          <> - شبا: <strong className="font-mono" dir="ltr">{formatIban(business.shabaNumber)}</strong></>
        )}
      </span>
    </div>
  );
};
