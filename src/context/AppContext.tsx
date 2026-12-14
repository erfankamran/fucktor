import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Invoice,
  Customer,
  Product,
  Quotation,
  Payment,
  PaymentAccount,
  BusinessProfile,
  User,
  ActivePage,
  PaymentMethod,
} from '../types';
import {
  customerService,
  productService,
  invoiceService,
  quotationService,
  businessService,
  paymentAccountService,
} from '../services';
import { storageAdapter } from '../db/storageAdapter';
import { initialUser, initialBusiness } from '../data/mockData';
import { defaultStampPresets, defaultSignaturePresets } from '../data/defaultAssets';

function runCleanDefaultsMigration(): void {
  if (storageAdapter.getItem<boolean>('clean_defaults_v1', false)) {
    return;
  }

  const existingBiz = storageAdapter.hasCollection('business_profile')
    ? storageAdapter.getItem<BusinessProfile>('business_profile', initialBusiness)
    : null;

  const preservedBusiness: BusinessProfile = {
    ...initialBusiness,
    stampUrl: existingBiz?.stampUrl !== undefined ? existingBiz.stampUrl : defaultStampPresets[0].url,
    signatureUrl:
      existingBiz?.signatureUrl !== undefined ? existingBiz.signatureUrl : defaultSignaturePresets[0].url,
    showStampByDefault: existingBiz?.showStampByDefault ?? true,
    showSignatureByDefault: existingBiz?.showSignatureByDefault ?? true,
    defaultTemplate: existingBiz?.defaultTemplate || initialBusiness.defaultTemplate,
    defaultOrientation: existingBiz?.defaultOrientation || initialBusiness.defaultOrientation,
    taxRate: existingBiz?.taxRate ?? initialBusiness.taxRate,
    defaultTaxRate: existingBiz?.defaultTaxRate ?? initialBusiness.defaultTaxRate,
  };

  storageAdapter.setItem('business_profile', preservedBusiness);
  storageAdapter.setItem('customers', []);
  storageAdapter.setItem('products', []);
  storageAdapter.setItem('invoices', []);
  storageAdapter.setItem('quotations', []);
  storageAdapter.setItem('payments', []);
  storageAdapter.setItem('payment_accounts', []);
  storageAdapter.setItem('users', []);
  storageAdapter.setItem('user', initialUser);
  storageAdapter.setItem('clean_defaults_v1', true);
}

runCleanDefaultsMigration();

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type?: 'success' | 'error' | 'info';
}

interface AppContextType {
  user: User;
  users: User[];
  business: BusinessProfile;
  invoices: Invoice[];
  customers: Customer[];
  products: Product[];
  quotations: Quotation[];
  payments: Payment[];
  paymentAccounts: PaymentAccount[];
  selectedPaymentAccountId: string | null;
  activePage: ActivePage;
  selectedInvoiceId: string | null;
  currentInvoiceId?: string | null;
  editingInvoiceId: string | null;
  selectedCustomerId: string | null;
  selectedQuotationId: string | null;
  isSidebarCollapsed: boolean;
  isMobileMenuOpen: boolean;
  toasts: ToastMessage[];
  isAuthModalOpen: boolean;
  isOnboardingModalOpen: boolean;
  isGlobalSearchOpen: boolean;

  // Viewport mode override (auto, mobile, desktop)
  viewMode: 'auto' | 'mobile' | 'desktop';
  setViewMode: (mode: 'auto' | 'mobile' | 'desktop') => void;

  // Navigation & UI
  navigate: (
    page: ActivePage,
    params?: {
      invoiceId?: string;
      customerId?: string;
      quotationId?: string;
      editInvoiceId?: string;
      paymentAccountId?: string;
    }
  ) => void;
  toggleSidebar: () => void;
  setIsMobileMenuOpen: (open: boolean) => void;
  showToast: (title: string, message?: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  setIsAuthModalOpen: (open: boolean) => void;
  setIsOnboardingModalOpen: (open: boolean) => void;
  setIsGlobalSearchOpen: (open: boolean) => void;

  // Document Wizard State
  creatingDocumentType: 'invoice' | 'quotation';
  setCreatingDocumentType: (type: 'invoice' | 'quotation') => void;
  startCreateDocument: (type: 'invoice' | 'quotation', customerId?: string) => void;
  startEditInvoice: (invoiceId: string) => void;

  // Real Invoice CRUD
  addInvoice: (invoiceData: Partial<Invoice>) => Invoice;
  updateInvoice: (id: string, updates: Partial<Invoice>) => Invoice;
  deleteInvoice: (id: string) => void;
  cancelInvoice: (id: string) => void;
  duplicateInvoice: (id: string) => Invoice;
  sendInvoice: (id: string) => void;
  markInvoiceAsViewed: (id: string) => void;

  // Payments
  recordPayment: (data: {
    invoiceId: string;
    amount: number;
    method: PaymentMethod;
    referenceNumber?: string;
    notes?: string;
    date?: string;
  }) => void;

  // Real Customer CRUD
  addCustomer: (customerData: Partial<Customer>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => Customer;
  deleteCustomer: (id: string) => void;
  toggleCustomerStatus: (id: string) => void;

  // Real Product & Service CRUD
  addProduct: (productData: Partial<Product>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => Product;
  deleteProduct: (id: string) => void;
  toggleProductStatus: (id: string) => void;

  // Real Quotation CRUD
  addQuotation: (quotationData: Partial<Quotation>) => Quotation;
  updateQuotation: (id: string, updates: Partial<Quotation>) => Quotation;
  deleteQuotation: (id: string) => void;
  convertQuotationToInvoice: (quotationId: string) => Invoice | null;

  // Real Bank Accounts & Cards CRUD
  addPaymentAccount: (data: Omit<PaymentAccount, 'id' | 'createdAt' | 'updatedAt'>) => PaymentAccount;
  updatePaymentAccount: (id: string, updates: Partial<PaymentAccount>) => PaymentAccount;
  deletePaymentAccount: (id: string) => boolean;
  togglePaymentAccountStatus: (id: string) => void;
  setDefaultPaymentAccount: (id: string) => void;
  getPaymentAccountById: (id: string) => PaymentAccount | undefined;
  getDefaultPaymentAccount: () => PaymentAccount | undefined;

  // System Users / Operators CRUD
  addUser: (userData: Partial<User>) => User;
  updateUser: (id: string, updates: Partial<User>) => User;
  deleteUser: (id: string) => void;
  switchActiveUser: (id: string) => void;

  // Business Profile, Stamp & Signature
  updateBusiness: (updates: Partial<BusinessProfile>) => void;
  updateBusinessProfile: (updates: Partial<BusinessProfile>) => void;
  saveStamp: (stampBase64: string) => void;
  removeStamp: () => void;
  saveSignature: (signatureBase64: string) => void;
  removeSignature: () => void;
  completeOnboarding: (data: Partial<BusinessProfile>) => void;
  resetToMockData: () => void;
  loginUser: (email: string) => void;
  logoutUser: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(() => {
    return storageAdapter.getItem<User>('user', initialUser);
  });

  const [users, setUsers] = useState<User[]>(() => {
    return storageAdapter.getItem<User[]>('users', []);
  });

  const [business, setBusiness] = useState<BusinessProfile>(() => {
    return businessService.getProfile();
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    return invoiceService.getAll();
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    return customerService.getAll();
  });

  const [products, setProducts] = useState<Product[]>(() => {
    return productService.getAll();
  });

  const [quotations, setQuotations] = useState<Quotation[]>(() => {
    return quotationService.getAll();
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    return storageAdapter.getItem<Payment[]>('payments', []);
  });

  const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccount[]>(() => {
    return paymentAccountService.getAll();
  });
  const [selectedPaymentAccountId, setSelectedPaymentAccountId] = useState<string | null>(null);

  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [viewMode, setViewMode] = useState<'auto' | 'mobile' | 'desktop'>('auto');
  const [creatingDocumentType, setCreatingDocumentType] = useState<'invoice' | 'quotation'>('invoice');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedQuotationId, setSelectedQuotationId] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

  // Sync payments & users to storage
  useEffect(() => {
    storageAdapter.setItem('payments', payments);
  }, [payments]);

  useEffect(() => {
    storageAdapter.setItem('users', users);
  }, [users]);

  // Toast Helpers
  const showToast = (title: string, message?: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  const navigate = (
    page: ActivePage,
    params?: {
      invoiceId?: string;
      customerId?: string;
      quotationId?: string;
      editInvoiceId?: string;
      paymentAccountId?: string;
    }
  ) => {
    if (params?.invoiceId) setSelectedInvoiceId(params.invoiceId);
    if (params?.customerId) setSelectedCustomerId(params.customerId);
    if (params?.quotationId) setSelectedQuotationId(params.quotationId);
    if (params?.editInvoiceId) setEditingInvoiceId(params.editInvoiceId);
    if (params?.paymentAccountId) setSelectedPaymentAccountId(params.paymentAccountId);
    setActivePage(page);
    setIsMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const startCreateDocument = (type: 'invoice' | 'quotation', customerId?: string) => {
    setCreatingDocumentType(type);
    setEditingInvoiceId(null);
    setSelectedCustomerId(customerId || null);
    navigate('create-wizard');
  };

  const startEditInvoice = (invoiceId: string) => {
    const isQuo = Boolean(quotationService.getById(invoiceId));
    setSelectedInvoiceId(invoiceId);
    setEditingInvoiceId(invoiceId);
    setCreatingDocumentType(isQuo ? 'quotation' : 'invoice');
    navigate('create-wizard', { invoiceId, editInvoiceId: invoiceId });
  };

  // ==========================================
  // INVOICE CRUD
  // ==========================================
  const addInvoice = (data: Partial<Invoice>): Invoice => {
    const created = invoiceService.create(data);
    setInvoices(invoiceService.getAll());
    setCustomers(customerService.getAll()); // customer spent updated
    showToast('فاکتور با موفقیت صادر شد.', `شماره فاکتور: ${created.number}`);
    return created;
  };

  const updateInvoice = (id: string, updates: Partial<Invoice>): Invoice => {
    const updated = invoiceService.update(id, updates);
    setInvoices(invoiceService.getAll());
    setCustomers(customerService.getAll());
    showToast('فاکتور با موفقیت به‌روزرسانی شد.');
    return updated;
  };

  const deleteInvoice = (id: string) => {
    const inv = invoiceService.getById(id);
    if (inv) {
      invoiceService.delete(id);
      setInvoices(invoiceService.getAll());
      setCustomers(customerService.getAll());
      if (selectedInvoiceId === id) setSelectedInvoiceId(null);
      showToast('فاکتور با موفقیت حذف شد.');
      return;
    }
    const quo = quotationService.getById(id);
    if (quo) {
      quotationService.delete(id);
      setQuotations(quotationService.getAll());
      if (selectedInvoiceId === id) setSelectedInvoiceId(null);
      showToast('فاکتور پیش‌فروش با موفقیت حذف شد.');
    }
  };

  const cancelInvoice = (id: string) => {
    invoiceService.cancelInvoice(id);
    setInvoices(invoiceService.getAll());
    setCustomers(customerService.getAll());
    showToast('فاکتور لغو شد.');
  };

  const duplicateInvoice = (id: string): Invoice => {
    const dup = invoiceService.duplicate(id);
    setInvoices(invoiceService.getAll());
    setCustomers(customerService.getAll());
    showToast('نسخه جدیدی از فاکتور کپی شد.', `شماره: ${dup.number}`);
    return dup;
  };

  const sendInvoice = (id: string) => {
    invoiceService.update(id, {
      status: 'sent',
      timeline: [
        ...(invoiceService.getById(id)?.timeline || []),
        {
          id: `tl-${Date.now()}`,
          title: 'فاکتور ارسال شد',
          description: 'پیامک یا لینک صورتحساب در اختیار مشتری قرار گرفت.',
          date: '۱۴۰۴/۰۱/۲۵',
          time: '۱۲:۱۰',
          type: 'sent',
        },
      ],
    });
    setInvoices(invoiceService.getAll());
    showToast('وضعیت به ارسال شده تغییر یافت.');
  };

  const markInvoiceAsViewed = (id: string) => {
    const inv = invoiceService.getById(id);
    if (inv && (inv.status === 'draft' || inv.status === 'sent')) {
      invoiceService.update(id, { status: 'viewed' });
      setInvoices(invoiceService.getAll());
    }
  };

  const recordPayment = (data: {
    invoiceId: string;
    amount: number;
    method: PaymentMethod;
    referenceNumber?: string;
    notes?: string;
    date?: string;
  }) => {
    const updated = invoiceService.recordPayment(data.invoiceId, data.amount);
    setInvoices(invoiceService.getAll());

    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      invoiceId: data.invoiceId,
      invoiceNumber: updated.number,
      customerId: updated.customerId,
      customerName: updated.customer?.name || 'مشتری',
      amount: data.amount,
      date: data.date || '۱۴۰۴/۰۱/۲۵',
      method: data.method,
      referenceNumber: data.referenceNumber,
      notes: data.notes,
      createdAt: new Date().toISOString(),
    };
    setPayments((prev) => [newPayment, ...prev]);

    showToast(
      'دریافت وجه با موفقیت ثبت شد.',
      `مبلغ ${data.amount.toLocaleString('fa-IR')} ریال برای فاکتور ${updated.number} منظور گردید.`
    );
  };

  // ==========================================
  // CUSTOMER CRUD
  // ==========================================
  const addCustomer = (customerData: Partial<Customer>): Customer => {
    const validation = customerService.validate(customerData);
    if (!validation.isValid) {
      showToast('خطا در ثبت مشتری', validation.error, 'error');
      throw new Error(validation.error);
    }
    const created = customerService.create(customerData as any);
    setCustomers(customerService.getAll());
    showToast('مشتری با موفقیت ایجاد شد.', `مشتری: ${created.name}`);
    return created;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>): Customer => {
    const updated = customerService.update(id, updates);
    setCustomers(customerService.getAll());
    showToast('اطلاعات مشتری به‌روزرسانی شد.');
    return updated;
  };

  const deleteCustomer = (id: string) => {
    customerService.delete(id);
    setCustomers(customerService.getAll());
    showToast('مشتری حذف شد.');
  };

  const toggleCustomerStatus = (id: string) => {
    const updated = customerService.toggleStatus(id);
    setCustomers(customerService.getAll());
    showToast(updated.isActive ? 'مشتری فعال شد.' : 'مشتری غیرفعال شد.');
  };

  // ==========================================
  // PRODUCT & SERVICE CRUD
  // ==========================================
  const addProduct = (productData: Partial<Product>): Product => {
    const validation = productService.validate(productData);
    if (!validation.isValid) {
      showToast('خطا در ثبت', validation.error, 'error');
      throw new Error(validation.error);
    }
    const created = productService.create(productData);
    setProducts(productService.getAll());
    const isService = created.type === 'service';
    showToast(isService ? 'خدمت با موفقیت ایجاد شد.' : 'محصول با موفقیت اضافه شد.', created.name);
    return created;
  };

  const updateProduct = (id: string, updates: Partial<Product>): Product => {
    const updated = productService.update(id, updates);
    setProducts(productService.getAll());
    showToast('اطلاعات به‌روزرسانی شد.');
    return updated;
  };

  const deleteProduct = (id: string) => {
    productService.delete(id);
    setProducts(productService.getAll());
    showToast('مورد با موفقیت حذف شد.');
  };

  const toggleProductStatus = (id: string) => {
    const updated = productService.toggleStatus(id);
    setProducts(productService.getAll());
    showToast(updated.isActive ? 'فعال شد.' : 'غیرفعال شد.');
  };

  // ==========================================
  // QUOTATION CRUD
  // ==========================================
  const addQuotation = (quotationData: Partial<Quotation>): Quotation => {
    const created = quotationService.create(quotationData);
    setQuotations(quotationService.getAll());
    showToast('پیش‌فاکتور با موفقیت صادر شد.', `شماره: ${created.number}`);
    return created;
  };

  const updateQuotation = (id: string, updates: Partial<Quotation>): Quotation => {
    const updated = quotationService.update(id, updates);
    setQuotations(quotationService.getAll());
    showToast('پیش‌فاکتور به‌روزرسانی شد.');
    return updated;
  };

  const deleteQuotation = (id: string) => {
    quotationService.delete(id);
    setQuotations(quotationService.getAll());
    if (selectedInvoiceId === id) setSelectedInvoiceId(null);
    showToast('فاکتور پیش‌فروش با موفقیت حذف شد.');
  };

  const convertQuotationToInvoice = (quotationId: string): Invoice | null => {
    try {
      const created = quotationService.convertToInvoice(quotationId);
      setInvoices(invoiceService.getAll());
      setQuotations(quotationService.getAll());
      setCustomers(customerService.getAll());
      showToast('پیش‌فاکتور با موفقیت به فاکتور تبدیل شد.', `شماره فاکتور: ${created.number}`);
      return created;
    } catch (err: any) {
      showToast('خطا در تبدیل پیش‌فاکتور', err.message, 'error');
      return null;
    }
  };

  // ==========================================
  // BUSINESS PROFILE & STAMP & SIGNATURE
  // ==========================================
  const updateBusinessProfile = (updates: Partial<BusinessProfile>) => {
    const updated = businessService.updateProfile(updates);
    setBusiness(updated);
    showToast('تنظیمات کسب‌وکار ذخیره شد.');
  };

  const updateBusiness = updateBusinessProfile;

  const saveStamp = (stampBase64: string) => {
    const updated = businessService.saveStamp(stampBase64);
    setBusiness(updated);
    showToast('مهر کسب‌وکار ذخیره شد.');
  };

  const removeStamp = () => {
    const updated = businessService.removeStamp();
    setBusiness(updated);
    showToast('مهر حذف گردید.');
  };

  const saveSignature = (signatureBase64: string) => {
    const updated = businessService.saveSignature(signatureBase64);
    setBusiness(updated);
    showToast('امضای دیجیتال ذخیره شد.');
  };

  const removeSignature = () => {
    const updated = businessService.removeSignature();
    setBusiness(updated);
    showToast('امضا حذف گردید.');
  };

  const completeOnboarding = (data: Partial<BusinessProfile>) => {
    const updated = businessService.updateProfile(data);
    setBusiness(updated);
    setUser((prev) => {
      const u = { ...prev, isOnboarded: true };
      storageAdapter.setItem('user', u);
      return u;
    });
    setIsOnboardingModalOpen(false);
    showToast('تبریک! کسب‌وکار شما با موفقیت راه‌اندازی شد.');
  };

  const resetToMockData = () => {
    const currentBiz = businessService.getProfile();
    storageAdapter.clearAll();
    storageAdapter.setItem('business_profile', {
      ...initialBusiness,
      stampUrl: currentBiz.stampUrl ?? defaultStampPresets[0].url,
      signatureUrl: currentBiz.signatureUrl ?? defaultSignaturePresets[0].url,
      showStampByDefault: currentBiz.showStampByDefault ?? true,
      showSignatureByDefault: currentBiz.showSignatureByDefault ?? true,
    });
    storageAdapter.setItem('clean_defaults_v1', true);
    window.location.reload();
  };

  const loginUser = (email: string) => {
    setUser((prev) => {
      const u = { ...prev, email };
      storageAdapter.setItem('user', u);
      return u;
    });
    setIsAuthModalOpen(false);
    showToast('خوش آمدید!', 'با موفقیت وارد شدید.');
  };

  const logoutUser = () => {
    showToast('از حساب کاربری خارج شدید.');
  };

  // ==========================================
  // SYSTEM USERS / OPERATORS CRUD
  // ==========================================
  const addUser = (userData: Partial<User>): User => {
    const newUser: User = {
      id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: userData.name?.trim() || 'کاربر جدید',
      email: userData.email?.trim() || '',
      phone: userData.phone?.trim() || '',
      role: userData.role?.trim() || 'اپراتور فروش',
      avatarUrl: '',
      isOnboarded: true,
    };
    setUsers((prev) => [newUser, ...prev]);
    if (!user.name) {
      setUser(newUser);
      storageAdapter.setItem('user', newUser);
    }
    showToast('کاربر جدید اضافه شد.', newUser.name);
    return newUser;
  };

  const updateUser = (id: string, updates: Partial<User>): User => {
    let updatedUser: User | undefined;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          updatedUser = { ...u, ...updates, id };
          return updatedUser;
        }
        return u;
      })
    );
    if (user.id === id && updatedUser) {
      setUser(updatedUser);
      storageAdapter.setItem('user', updatedUser);
    }
    showToast('اطلاعات کاربر به‌روزرسانی شد.');
    return updatedUser || { ...user, ...updates, id };
  };

  const deleteUser = (id: string) => {
    const remaining = users.filter((u) => u.id !== id);
    setUsers(remaining);
    if (user.id === id) {
      const fallbackUser = remaining[0] || initialUser;
      setUser(fallbackUser);
      storageAdapter.setItem('user', fallbackUser);
    }
    showToast('کاربر با موفقیت حذف شد.');
  };

  const switchActiveUser = (id: string) => {
    const found = users.find((u) => u.id === id);
    if (found) {
      setUser(found);
      storageAdapter.setItem('user', found);
      showToast('کاربر فعال تغییر یافت', found.name);
    }
  };

  // ==========================================
  // PAYMENT ACCOUNT (BANK & CARDS) CRUD
  // ==========================================
  const addPaymentAccount = (
    data: Omit<PaymentAccount, 'id' | 'createdAt' | 'updatedAt'>
  ): PaymentAccount => {
    const res = paymentAccountService.create(data);
    if (!res.account) {
      showToast('خطا در ثبت حساب بانکی', res.error || 'اطلاعات وارد شده نامعتبر است.', 'error');
      throw new Error(res.error || 'خطا در ثبت حساب');
    }
    setPaymentAccounts(paymentAccountService.getAll());
    showToast('حساب یا کارت با موفقیت اضافه شد.', res.account.title);
    return res.account;
  };

  const updatePaymentAccount = (
    id: string,
    updates: Partial<PaymentAccount>
  ): PaymentAccount => {
    const res = paymentAccountService.update(id, updates);
    if (!res.account) {
      showToast('خطا در به‌روزرسانی', res.error || 'مشکلی رخ داد.', 'error');
      throw new Error(res.error || 'خطا در به‌روزرسانی');
    }
    setPaymentAccounts(paymentAccountService.getAll());
    showToast('اطلاعات حساب به‌روزرسانی شد.', res.account.title);
    return res.account;
  };

  const deletePaymentAccount = (id: string): boolean => {
    const res = paymentAccountService.delete(id);
    if (!res.success) {
      showToast('خطا در حذف حساب', res.error || 'مشکلی رخ داد.', 'error');
      return false;
    }
    setPaymentAccounts(paymentAccountService.getAll());
    showToast('حساب بانکی با موفقیت حذف شد.');
    return true;
  };

  const togglePaymentAccountStatus = (id: string) => {
    const res = paymentAccountService.toggleStatus(id);
    if (res.account) {
      setPaymentAccounts(paymentAccountService.getAll());
      showToast(
        res.account.isActive ? 'حساب فعال شد' : 'حساب غیرفعال شد',
        res.account.title
      );
    }
  };

  const setDefaultPaymentAccount = (id: string) => {
    const res = paymentAccountService.setDefault(id);
    if (res.error) {
      showToast('خطا در تنظیم پیش‌فرض', res.error, 'error');
      return;
    }
    setPaymentAccounts(paymentAccountService.getAll());
    showToast('حساب پیش‌فرض تنظیم شد', res.account?.title);
  };

  const getPaymentAccountById = (id: string): PaymentAccount | undefined => {
    return paymentAccounts.find((a) => a.id === id);
  };

  const getDefaultPaymentAccount = (): PaymentAccount | undefined => {
    return (
      paymentAccounts.find((a) => a.isDefault && a.isActive) ||
      paymentAccounts.find((a) => a.isDefault) ||
      paymentAccounts.find((a) => a.isActive) ||
      paymentAccounts[0]
    );
  };

  return (
    <AppContext.Provider
      value={{
        user,
        users,
        business,
        invoices,
        customers,
        products,
        quotations,
        payments,
        paymentAccounts,
        selectedPaymentAccountId,
        activePage,
        selectedInvoiceId,
        currentInvoiceId: selectedInvoiceId,
        editingInvoiceId,
        selectedCustomerId,
        selectedQuotationId,
        isSidebarCollapsed,
        isMobileMenuOpen,
        toasts,
        isAuthModalOpen,
        isOnboardingModalOpen,
        isGlobalSearchOpen,
        viewMode,
        setViewMode,
        navigate,
        toggleSidebar,
        setIsMobileMenuOpen,
        showToast,
        removeToast,
        setIsAuthModalOpen,
        setIsOnboardingModalOpen,
        setIsGlobalSearchOpen,
        creatingDocumentType,
        setCreatingDocumentType,
        startCreateDocument,
        startEditInvoice,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        cancelInvoice,
        duplicateInvoice,
        sendInvoice,
        markInvoiceAsViewed,
        recordPayment,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        toggleCustomerStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStatus,
        addQuotation,
        updateQuotation,
        deleteQuotation,
        convertQuotationToInvoice,
        addPaymentAccount,
        updatePaymentAccount,
        deletePaymentAccount,
        togglePaymentAccountStatus,
        setDefaultPaymentAccount,
        getPaymentAccountById,
        getDefaultPaymentAccount,
        addUser,
        updateUser,
        deleteUser,
        switchActiveUser,
        updateBusiness,
        updateBusinessProfile,
        saveStamp,
        removeStamp,
        saveSignature,
        removeSignature,
        completeOnboarding,
        resetToMockData,
        loginUser,
        logoutUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
