export type InvoiceStatus =
  | 'draft'       // پیش‌نویس
  | 'sent'        // ارسال شده
  | 'viewed'      // مشاهده شده
  | 'paid'        // پرداخت شده
  | 'partial'     // پرداخت ناقص
  | 'overdue'     // سررسید گذشته
  | 'cancelled';  // لغو شده

export type QuotationStatus =
  | 'draft'       // پیش‌نویس
  | 'sent'        // ارسال شده
  | 'viewed'      // مشاهده شده
  | 'accepted'    // پذیرفته شده
  | 'rejected'    // رد شده
  | 'expired';    // منقضی شده

export type PaymentMethod =
  | 'card_to_card'  // کارت به کارت
  | 'bank_transfer' // حواله پایا / ساتنا
  | 'pos'           // کارتخوان
  | 'online'        // درگاه پرداخت آنلاین
  | 'cash'          // نقدی
  | 'other';        // سایر

export type CustomerType = 'individual' | 'business'; // حقیقی یا حقوقی

export type ProductType = 'product' | 'service'; // کالا یا خدمت

export type PaymentAccountType = 'bank_account' | 'bank_card'; // حساب بانکی یا کارت بانکی
export type BankAccountType = 'current' | 'short_term' | 'long_term' | 'other'; // جاری، کوتاه‌مدت، بلندمدت، سایر

export interface PaymentAccount {
  id: string;
  businessId?: string;
  title: string; // عنوان حساب یا کارت
  type: PaymentAccountType;
  bankName: string; // نام بانک
  accountHolderName?: string; // نام صاحب حساب یا کارت
  accountNumber?: string; // شماره حساب
  cardNumber?: string; // شماره کارت (۱۶ رقمی نرمال‌شده)
  iban?: string; // شماره شبا IR...
  accountType?: BankAccountType; // نوع حساب
  isActive: boolean;
  isDefault: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentSnapshot {
  title?: string;
  type?: PaymentAccountType;
  bankName?: string;
  accountHolderName?: string;
  accountNumber?: string;
  cardNumber?: string;
  iban?: string;
}

export type TemplateOrientation = 'vertical' | 'horizontal';

export type InvoiceTemplateType =
  | 'vertical-simple'
  | 'vertical-modern'
  | 'vertical-formal'
  | 'vertical-classic'
  | 'vertical-minimal'
  | 'horizontal-simple'
  | 'horizontal-modern'
  | 'horizontal-formal'
  | 'horizontal-classic'
  | 'horizontal-minimal'
  // Legacy aliases
  | 'simple'
  | 'modern'
  | 'classic'
  | 'minimal';

export interface Customer {
  id: string;
  name: string;
  companyName?: string;
  type: CustomerType;
  email?: string;
  phone: string;
  nationalId?: string; // کد ملی یا شناسه ملی
  economicCode?: string; // کد اقتصادی
  address?: string;
  city?: string;
  postalCode?: string;
  notes?: string;
  createdAt: string;
  totalSpent?: number;
  invoicesCount?: number;
  isActive?: boolean;
}

export interface Product {
  id: string;
  name: string;
  type: ProductType;
  sku: string; // شناسه یا بارکد کالا
  description?: string;
  unit: string; // عدد، بسته، ساعت، متر، کیلوگرم، دستگاه...
  unitPrice: number;
  taxRate: number; // درصد مالیات پیش‌فرض (مثلاً ۱۰٪)
  isActive: boolean;
  category?: string;
  stock?: number;
}

export interface InvoiceItem {
  id: string;
  productId?: string;
  title: string;
  description?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discount: number; // مبلغ یا درصد تخفیف ردیف
  discountType: 'percentage' | 'fixed';
  taxRate: number; // درصد مالیات
  total: number; // مبلغ نهایی ردیف
}

export interface TimelineEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  type: 'created' | 'sent' | 'viewed' | 'paid' | 'cancelled';
}

export interface Invoice {
  id: string;
  documentType?: 'invoice' | 'quotation'; // فاکتور یا پیش‌فاکتور
  number: string; // مثلاً INV-1024
  customerId: string;
  customer?: Customer;
  issueDate: string; // تاریخ صدور ۱۴۰۴/۰۱/۲۵
  dueDate: string;   // تاریخ سررسید ۱۴۰۴/۰۲/۲۵
  currency: string;  // ریال
  items: InvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shippingFee: number;
  grandTotal: number;
  paidAmount: number;
  status: InvoiceStatus;
  paymentTerms: string; // نقدی، ۱۵ روزه، ۳۰ روزه
  paymentAccountId?: string; // شناسه حساب یا کارت متصل
  showPaymentInfo?: boolean; // نمایش اطلاعات پرداخت در فاکتور (پیش‌فرض روشن)
  paymentSnapshot?: PaymentSnapshot; // اسنپ‌شات مستقل و تغییرناپذیر اطلاعات حساب در لحظه صدور
  paymentDetails?: {
    bankName?: string;
    accountNumber?: string;
    shabaNumber?: string;
    cardNumber?: string;
    accountHolder?: string;
  };
  notes?: string;
  terms?: string;
  internalNotes?: string;
  template: InvoiceTemplateType;
  orientation?: TemplateOrientation;
  showStamp?: boolean;
  showSignature?: boolean;
  accentColor: string;
  timeline: TimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface Quotation {
  id: string;
  number: string; // QOT-501
  customerId: string;
  customer?: Customer;
  issueDate: string;
  validUntil: string;
  currency: string;
  items: InvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  status: QuotationStatus;
  paymentAccountId?: string;
  showPaymentInfo?: boolean;
  paymentSnapshot?: PaymentSnapshot;
  template?: InvoiceTemplateType;
  orientation?: TemplateOrientation;
  showStamp?: boolean;
  showSignature?: boolean;
  notes?: string;
  terms?: string;
  convertedToInvoiceId?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  referenceNumber?: string; // شماره پیگیری یا ارجاع
  notes?: string;
  createdAt: string;
}

export interface BusinessProfile {
  name: string;
  ownerName?: string; // نام صاحب کسب‌وکار
  brandName: string;
  legalName?: string;
  type: string;
  country: string;
  currency: string;
  phone: string;
  mobile: string;
  email: string;
  website?: string;
  address: string;
  city: string;
  postalCode?: string;
  economicCode?: string;
  nationalId?: string;
  registrationNumber?: string;
  logoUrl?: string;
  stampUrl?: string;
  signatureUrl?: string;
  showStampByDefault?: boolean;
  showSignatureByDefault?: boolean;
  bankName: string;
  accountNumber?: string;
  cardNumber: string;
  shabaNumber: string;
  accountHolder: string;
  defaultTaxRate: number;
  taxRate?: number;
  defaultPaymentTerms: string;
  invoicePrefix: string;
  defaultTemplate: InvoiceTemplateType;
  defaultOrientation?: TemplateOrientation;
  accentColor: string;
  footerText: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatarUrl?: string;
  isOnboarded: boolean;
}

export type ActivePage =
  | 'home'
  | 'invoices'
  | 'create-wizard'
  | 'create-invoice'
  | 'invoice-detail'
  | 'customers'
  | 'customer-detail'
  | 'products'
  | 'services'
  | 'settings'
  | 'dashboard'
  | 'quotations'
  | 'create-quotation'
  | 'payments'
  | 'payment-accounts'
  | 'payment-account-detail'
  | 'reports'
  | 'public-invoice';
