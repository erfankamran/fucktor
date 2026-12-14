import {
  BusinessProfile,
  Customer,
  Invoice,
  Payment,
  PaymentAccount,
  Product,
  Quotation,
  User,
} from '../types';
import { defaultStampPresets, defaultSignaturePresets } from './defaultAssets';

export const initialUser: User = {
  id: 'usr-default',
  name: '',
  email: '',
  phone: '',
  role: '',
  avatarUrl: '',
  isOnboarded: false,
};

export const initialBusiness: BusinessProfile = {
  name: '',
  ownerName: '',
  brandName: '',
  legalName: '',
  type: '',
  country: 'ایران',
  currency: 'ریال',
  phone: '',
  mobile: '',
  email: '',
  website: '',
  address: '',
  city: '',
  postalCode: '',
  economicCode: '',
  nationalId: '',
  registrationNumber: '',
  logoUrl: '',
  stampUrl: defaultStampPresets[0].url,
  signatureUrl: defaultSignaturePresets[0].url,
  showStampByDefault: true,
  showSignatureByDefault: true,
  bankName: '',
  cardNumber: '',
  shabaNumber: '',
  accountHolder: '',
  defaultTaxRate: 10,
  taxRate: 10,
  defaultPaymentTerms: '',
  invoicePrefix: 'INV-',
  defaultTemplate: 'vertical-classic',
  defaultOrientation: 'vertical',
  accentColor: '#7261DF',
  footerText: '',
};

export const initialCustomers: Customer[] = [];

export const initialProducts: Product[] = [];

export const initialInvoices: Invoice[] = [];

export const initialQuotations: Quotation[] = [];

export const initialPayments: Payment[] = [];

// Formatting Utilities
export function formatCurrency(amount: number, currency: string = 'ریال'): string {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const formatted = safeAmount.toLocaleString('fa-IR');
  return currency ? `${formatted} ${currency}` : formatted;
}

export function formatPersianNumber(val: number | string): string {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d, 10)]);
}

// Convert numbers to Persian text words (مبلغ به حروف)
export function numberToWordsPersian(num: number): string {
  const safeNum = Math.floor(Number(num));
  if (!Number.isFinite(safeNum) || safeNum <= 0) return 'صفر ریال';

  const ones = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
  const teens = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
  const tens = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
  const hundreds = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
  const thousands = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];

  function convertGroup(n: number): string {
    const parts: string[] = [];
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;

    if (h > 0) parts.push(hundreds[h]);

    if (t === 1) {
      parts.push(teens[o]);
    } else {
      if (t > 1) parts.push(tens[t]);
      if (o > 0) parts.push(ones[o]);
    }

    return parts.join(' و ');
  }

  let result = '';
  let groupIndex = 0;
  let remaining = Math.abs(safeNum);

  while (remaining > 0) {
    const group = remaining % 1000;
    if (group > 0) {
      const groupText = convertGroup(group);
      const textWithThousand = thousands[groupIndex] ? `${groupText} ${thousands[groupIndex]}` : groupText;
      result = result ? `${textWithThousand} و ${result}` : textWithThousand;
    }
    remaining = Math.floor(remaining / 1000);
    groupIndex++;
  }

  return `${result} ریال`;
}

export const initialPaymentAccounts: PaymentAccount[] = [];
