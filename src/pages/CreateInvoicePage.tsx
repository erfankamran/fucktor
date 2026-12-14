import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Customer, InvoiceItem, InvoiceTemplateType, Product } from '../types';
import { formatCurrency, formatPersianNumber } from '../data/mockData';
import { PrintableInvoice } from '../components/invoice/PrintableInvoice';
import { Modal } from '../components/common/Modal';
import { formatCardNumber, formatIban } from '../data/iranianBanks';
import {
  Plus,
  Trash2,
  Calendar,
  UserPlus,
  Package,
  Eye,
  Save,
  Send,
  ArrowRight,
  Sparkles,
  Building2,
  FileText,
  Search,
  Check,
  Stamp,
  PenTool,
  Palette,
  Briefcase,
  CreditCard,
  Landmark,
  ExternalLink,
} from 'lucide-react';

export const CreateInvoicePage: React.FC = () => {
  const {
    customers,
    products,
    invoices,
    quotations,
    business,
    paymentAccounts,
    creationDocumentType,
    editingDocumentId,
    addInvoice,
    updateInvoice,
    addQuotation,
    updateQuotation,
    addCustomer,
    navigate,
    showToast,
  } = useApp();

  const isQuotation = creationDocumentType === 'quotation';
  const isEditing = !!editingDocumentId;

  // Invoice / Quotation Meta
  const [docNumber, setDocNumber] = useState(
    isQuotation
      ? `QUO-${Math.floor(1000 + Math.random() * 9000)}`
      : `${business.invoicePrefix || 'INV-'}${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [issueDate, setIssueDate] = useState('۱۴۰۴/۰۱/۲۵');
  const [dueDateOrValid, setDueDateOrValid] = useState('۱۴۰۴/۰۲/۲۵');
  const currency = 'ریال';
  const [paymentTerms, setPaymentTerms] = useState(business.defaultPaymentTerms || 'نقدی');
  const [template, setTemplate] = useState<InvoiceTemplateType>(
    (business.defaultTemplate as InvoiceTemplateType) || 'vertical-modern'
  );
  const [accentColor, setAccentColor] = useState(business.accentColor || '#2563EB');
  const [showStamp, setShowStamp] = useState(business.showStampByDefault ?? true);
  const [showSignature, setShowSignature] = useState(business.showSignatureByDefault ?? true);

  // Payment Account selection
  const defaultPayAcc =
    paymentAccounts.find((a) => a.isDefault && a.isActive) ||
    paymentAccounts.find((a) => a.isActive);
  const [selectedPaymentAccountId, setSelectedPaymentAccountId] = useState<string>(
    defaultPayAcc?.id || ''
  );
  const [showPaymentInfo, setShowPaymentInfo] = useState<boolean>(true);

  // Customer
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    customers[0]?.id || ''
  );
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    type: 'individual' as 'individual' | 'business',
    nationalId: '',
  });

  // Line items
  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: 'it-1',
      title: products[0]?.name || 'لپ‌تاپ لنوو ThinkPad',
      description: products[0]?.description || '',
      quantity: 1,
      unit: products[0]?.unit || 'دستگاه',
      unitPrice: products[0]?.unitPrice || 12000000,
      discount: 0,
      discountType: 'fixed',
      taxRate: products[0]?.taxRate ?? 10,
      total: products[0]?.unitPrice || 12000000,
    },
  ]);

  // Catalog picker modal
  const [isCatalogPickerOpen, setIsCatalogPickerOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<'all' | 'product' | 'service'>('all');

  // Additional fees
  const [shippingFee, setShippingFee] = useState<number>(0);
  const [overallDiscount, setOverallDiscount] = useState<number>(0);
  const [notes, setNotes] = useState('از همکاری و خرید شما صمیمانه سپاسگزاریم.');
  const [terms, setTerms] = useState('کلیه اجناس دارای ضمانت اصالت فاکتورپرو می‌باشند.');

  // Preview tab on mobile
  const [activeTab, setActiveTab] = useState<'form' | 'preview'>('form');

  // Load existing document data if editing
  useEffect(() => {
    if (!isEditing || !editingDocumentId) return;

    if (isQuotation) {
      const quo = quotations.find((q) => q.id === editingDocumentId);
      if (quo) {
        setDocNumber(quo.number);
        setIssueDate(quo.issueDate);
        setDueDateOrValid(quo.validUntil);
        setSelectedCustomerId(quo.customerId);
        setItems(quo.items || []);
        setNotes(quo.notes || '');
        if (quo.template) setTemplate(quo.template);
        if (quo.accentColor) setAccentColor(quo.accentColor);
        if (quo.showStamp !== undefined) setShowStamp(quo.showStamp);
        if (quo.showSignature !== undefined) setShowSignature(quo.showSignature);
        if (quo.paymentAccountId) setSelectedPaymentAccountId(quo.paymentAccountId);
        if (quo.showPaymentInfo !== undefined) setShowPaymentInfo(quo.showPaymentInfo);
      }
    } else {
      const inv = invoices.find((i) => i.id === editingDocumentId);
      if (inv) {
        setDocNumber(inv.number);
        setIssueDate(inv.issueDate);
        setDueDateOrValid(inv.dueDate);
        setSelectedCustomerId(inv.customerId);
        setItems(inv.items || []);
        setShippingFee(inv.shippingFee || 0);
        setPaymentTerms(inv.paymentTerms || '');
        setNotes(inv.notes || '');
        setTerms(inv.terms || '');
        if (inv.template) setTemplate(inv.template);
        if (inv.accentColor) setAccentColor(inv.accentColor);
        if (inv.showStamp !== undefined) setShowStamp(inv.showStamp);
        if (inv.showSignature !== undefined) setShowSignature(inv.showSignature);
        if (inv.paymentAccountId) setSelectedPaymentAccountId(inv.paymentAccountId);
        if (inv.showPaymentInfo !== undefined) setShowPaymentInfo(inv.showPaymentInfo);
      }
    }
  }, [isEditing, editingDocumentId, isQuotation, invoices, quotations]);

  // Recalculate item total when quantity, unitPrice, discount, or tax changes
  const updateItem = (index: number, updates: Partial<InvoiceItem>) => {
    setItems((prev) => {
      const copy = [...prev];
      const current = { ...copy[index], ...updates };
      const rowBase = current.quantity * current.unitPrice;
      const rowDiscount = Math.min(rowBase, current.discount || 0);
      const afterDiscount = rowBase - rowDiscount;
      const rowTax = (afterDiscount * (current.taxRate || 0)) / 100;
      current.total = Math.round(afterDiscount + rowTax);
      copy[index] = current;
      return copy;
    });
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: `it-${Date.now()}`,
      title: '',
      description: '',
      quantity: 1,
      unit: 'عدد',
      unitPrice: 0,
      discount: 0,
      discountType: 'fixed',
      taxRate: business.defaultTaxRate ?? 10,
      total: 0,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) {
      showToast('حداقل یک ردیف کالا یا خدمت مورد نیاز است', undefined, 'info');
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Add item from catalog
  const selectProductFromCatalog = (product: Product) => {
    const rowBase = 1 * product.unitPrice;
    const rowTax = (rowBase * (product.taxRate || 0)) / 100;
    const newItem: InvoiceItem = {
      id: `it-${Date.now()}`,
      productId: product.id,
      title: product.name,
      description: product.description || '',
      quantity: 1,
      unit: product.unit || 'عدد',
      unitPrice: product.unitPrice,
      discount: 0,
      discountType: 'fixed',
      taxRate: product.taxRate ?? 10,
      total: Math.round(rowBase + rowTax),
    };
    setItems((prev) => [...prev, newItem]);
    setIsCatalogPickerOpen(false);
    showToast('آیتم اضافه شد', `${product.name} به اقلام افزوده گردید.`);
  };

  // Calculated totals
  const subtotal = items.reduce((acc, curr) => acc + curr.quantity * curr.unitPrice, 0);
  const itemsDiscountTotal = items.reduce((acc, curr) => acc + (curr.discount || 0), 0);
  const totalDiscount = itemsDiscountTotal + (overallDiscount || 0);
  const totalTax = items.reduce((acc, curr) => {
    const afterDiscount = curr.quantity * curr.unitPrice - (curr.discount || 0);
    return acc + (afterDiscount * (curr.taxRate || 0)) / 100;
  }, 0);
  const grandTotal = Math.max(0, Math.round(subtotal - totalDiscount + totalTax + (shippingFee || 0)));

  // Selected customer object (used for snapshot!)
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0];

  // Selected payment account & snapshot for live preview
  const activePayAcc = paymentAccounts.find((a) => a.id === selectedPaymentAccountId);
  const paymentSnapshot = activePayAcc
    ? {
        title: activePayAcc.title,
        type: activePayAcc.type,
        bankName: activePayAcc.bankName,
        accountHolderName: activePayAcc.accountHolderName,
        accountNumber: activePayAcc.accountNumber,
        cardNumber: activePayAcc.cardNumber,
        iban: activePayAcc.iban,
      }
    : undefined;

  // Prepared draft object for live preview
  const liveDoc = {
    id: editingDocumentId || 'draft-temp',
    number: docNumber,
    customerId: selectedCustomerId,
    customer: selectedCustomer,
    issueDate,
    dueDate: dueDateOrValid,
    validUntil: dueDateOrValid,
    currency: 'ریال',
    items,
    subtotal,
    discountTotal: totalDiscount,
    taxTotal: Math.round(totalTax),
    shippingFee,
    grandTotal,
    paidAmount: 0,
    status: (isQuotation ? 'sent' : 'draft') as any,
    paymentTerms,
    paymentAccountId: selectedPaymentAccountId,
    showPaymentInfo,
    paymentSnapshot,
    notes,
    terms,
    template,
    accentColor,
    showStamp,
    showSignature,
    timeline: [],
    createdAt: issueDate,
    updatedAt: issueDate,
  };

  const handleSaveDocument = (status: 'draft' | 'sent') => {
    if (!selectedCustomerId) {
      showToast('لطفاً یک مشتری را انتخاب کنید', undefined, 'error');
      return;
    }
    if (items.length === 0 || !items[0].title) {
      showToast('لطفاً عنوان کالا یا خدمت را مشخص کنید', undefined, 'error');
      return;
    }

    if (isQuotation) {
      // Quotation creation / update
      if (isEditing && editingDocumentId) {
        updateQuotation(editingDocumentId, {
          number: docNumber,
          customerId: selectedCustomerId,
          customer: selectedCustomer,
          issueDate,
          validUntil: dueDateOrValid,
          currency: 'ریال',
          items,
          subtotal,
          discountTotal: totalDiscount,
          taxTotal: Math.round(totalTax),
          grandTotal,
          status,
          paymentAccountId: selectedPaymentAccountId,
          showPaymentInfo,
          notes,
          terms,
          template,
          accentColor,
          showStamp,
          showSignature,
        });
        showToast('پیش‌فاکتور ذخیره شد', `پیش‌فاکتور ${docNumber} به‌روزرسانی شد.`);
        navigate('quotations');
      } else {
        const createdQuo = addQuotation({
          number: docNumber,
          customerId: selectedCustomerId,
          customer: selectedCustomer,
          issueDate,
          validUntil: dueDateOrValid,
          currency: 'ریال',
          items,
          subtotal,
          discountTotal: totalDiscount,
          taxTotal: Math.round(totalTax),
          grandTotal,
          status,
          paymentAccountId: selectedPaymentAccountId,
          showPaymentInfo,
          notes,
          terms,
          template,
          accentColor,
          showStamp,
          showSignature,
        });
        showToast('پیش‌فاکتور جدید صادر شد', `پیش‌فاکتور ${docNumber} با موفقیت ثبت شد.`);
        navigate('quotations');
      }
    } else {
      // Invoice creation / update
      if (isEditing && editingDocumentId) {
        updateInvoice(editingDocumentId, {
          number: docNumber,
          customerId: selectedCustomerId,
          customer: selectedCustomer,
          issueDate,
          dueDate: dueDateOrValid,
          currency: 'ریال',
          items,
          subtotal,
          discountTotal: totalDiscount,
          taxTotal: Math.round(totalTax),
          shippingFee,
          grandTotal,
          status,
          paymentTerms,
          paymentAccountId: selectedPaymentAccountId,
          showPaymentInfo,
          notes,
          terms,
          template,
          accentColor,
          showStamp,
          showSignature,
        });
        showToast('فاکتور به‌روزرسانی شد', `فاکتور ${docNumber} ذخیره گردید.`);
        navigate('invoice-detail', { invoiceId: editingDocumentId });
      } else {
        const created = addInvoice({
          number: docNumber,
          customerId: selectedCustomerId,
          customer: selectedCustomer,
          issueDate,
          dueDate: dueDateOrValid,
          currency: 'ریال',
          items,
          subtotal,
          discountTotal: totalDiscount,
          taxTotal: Math.round(totalTax),
          shippingFee,
          grandTotal,
          status,
          paymentTerms,
          paymentAccountId: selectedPaymentAccountId,
          showPaymentInfo,
          notes,
          terms,
          template,
          accentColor,
          showStamp,
          showSignature,
        });
        navigate('invoice-detail', { invoiceId: created.id });
      }
    }
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerForm.name) return;
    const added = addCustomer(newCustomerForm);
    setSelectedCustomerId(added.id);
    setIsNewCustomerModalOpen(false);
    setNewCustomerForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      type: 'individual',
      nationalId: '',
    });
  };

  const filteredCatalog = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(catalogSearch.toLowerCase());
    const matchesCategory =
      catalogCategoryFilter === 'all' ||
      (catalogCategoryFilter === 'service' ? p.type === 'service' : p.type !== 'service');
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-5 pb-16">
      {/* Top Header & Mobile Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(isQuotation ? 'quotations' : 'invoices')}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            title="بازگشت"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>{isQuotation ? (isEditing ? 'ویرایش پیش‌فاکتور' : 'صدور پیش‌فاکتور جدید') : (isEditing ? 'ویرایش فاکتور فروش' : 'صدور فاکتور جدید')}</span>
              <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                {docNumber}
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              فرم هوشمند ثبت اطلاعات، درج اقلام کالا/خدمات و پیش‌نمایش چاپ بی‌درنگ
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto justify-end">
          {/* Mobile Tab Toggle: Form vs Preview */}
          <div className="flex xl:hidden bg-slate-100 p-1 rounded-xl border text-xs font-semibold">
            <button
              onClick={() => setActiveTab('form')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'form' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
              }`}
            >
              فرم
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                activeTab === 'preview' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              پیش‌نمایش
            </button>
          </div>

          <button
            onClick={() => handleSaveDocument('draft')}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs transition-all active:scale-95"
          >
            <Save className="w-3.5 h-3.5" />
            <span>ذخیره پیش‌نویس</span>
          </button>

          <button
            onClick={() => handleSaveDocument('sent')}
            className="flex items-center gap-1.5 px-4 sm:px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-600/20 transition-all active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isQuotation ? 'ثبت و ارسال استعلام' : 'ثبت و صدور فاکتور'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout: Form on Right / Preview on Left */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* FORM SECTION (Takes 7 cols on XL) */}
        <div
          className={`space-y-5 ${
            activeTab === 'form' ? 'block' : 'hidden xl:block'
          } xl:col-span-7`}
        >
          {/* Section 1: Customer Selector */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">
                  ۱
                </span>
                اطلاعات خریدار / مشتری
              </h3>
              <button
                type="button"
                onClick={() => setIsNewCustomerModalOpen(true)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" />
                مشتری جدید
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                انتخاب از لیست مشتریان
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs sm:text-sm font-medium focus:border-blue-500 outline-none"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.companyName ? `(${c.companyName})` : ''} - {c.phone}
                  </option>
                ))}
              </select>
            </div>

            {selectedCustomer && (
              <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1">
                <p>
                  <strong className="text-slate-800">نشانی:</strong> {selectedCustomer.address}
                </p>
                <p>
                  <strong className="text-slate-800">تلفن:</strong> {selectedCustomer.phone} •{' '}
                  <strong className="text-slate-800">ایمیل:</strong> {selectedCustomer.email || '---'}
                </p>
              </div>
            )}
          </div>

          {/* Section 2: Dates & Meta */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">
                ۲
              </span>
              مشخصات و زمان‌بندی سند
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  شماره سند
                </label>
                <input
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800 focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  تاریخ صدور
                </label>
                <input
                  type="text"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isQuotation ? 'مهلت اعتبار' : 'تاریخ سررسید'}
                </label>
                <input
                  type="text"
                  value={dueDateOrValid}
                  onChange={(e) => setDueDateOrValid(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            {!isQuotation && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  شرایط پرداخت
                </label>
                <input
                  type="text"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  placeholder="نقدی، چک، واریز به کارت"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
                />
              </div>
            )}
          </div>

          {/* Section 3: Line Items */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">
                  ۳
                </span>
                اقلام کالا و خدمات
              </h3>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCatalogPickerOpen(true)}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100/80 text-blue-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>انتخاب از انبار</span>
                </button>
                <button
                  type="button"
                  onClick={addItem}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ردیف جدید</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-400">
                      ردیف {formatPersianNumber(idx + 1)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="حذف این ردیف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        شرح کالا یا خدمت
                      </label>
                      <input
                        type="text"
                        placeholder="نام کالا یا عنوان خدمات..."
                        value={item.title}
                        onChange={(e) => updateItem(idx, { title: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:border-blue-500 outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        تعداد / مقدار
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity || ''}
                        onChange={(e) =>
                          updateItem(idx, { quantity: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono font-bold text-center outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        واحد
                      </label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => updateItem(idx, { unit: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-center outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        مالیات (٪)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={item.taxRate ?? 10}
                        onChange={(e) => updateItem(idx, { taxRate: Number(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-center outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200/40">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        قیمت واحد ({currency})
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={item.unitPrice || ''}
                        onChange={(e) =>
                          updateItem(idx, { unitPrice: Number(e.target.value) || 0 })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono font-bold outline-none text-left"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        تخفیف سطر ({currency})
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.discount || ''}
                        onChange={(e) =>
                          updateItem(idx, { discount: Number(e.target.value) || 0 })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono outline-none text-left"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">مجموع این سطر با مالیات:</span>
                    <span className="font-bold font-mono text-slate-900">
                      {formatCurrency(item.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Stamp, Signature & Notes */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">
                ۴
              </span>
              تنظیمات مهر، امضا و پاورقی
            </h3>

            {/* Stamp & Signature Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/60">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showStamp}
                  onChange={(e) => setShowStamp(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300"
                />
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Stamp className="w-3.5 h-3.5 text-blue-600" />
                  <span>درج مهر رسمی کسب‌وکار</span>
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSignature}
                  onChange={(e) => setShowSignature(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300"
                />
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <PenTool className="w-3.5 h-3.5 text-indigo-600" />
                  <span>درج امضای دیجیتال</span>
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  تخفیف کلی بر روی فاکتور ({currency})
                </label>
                <input
                  type="number"
                  value={overallDiscount || ''}
                  onChange={(e) => setOverallDiscount(Number(e.target.value) || 0)}
                  placeholder="۰"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none text-left"
                  dir="ltr"
                />
              </div>

              {!isQuotation && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    هزینه حمل و ارسال ({currency})
                  </label>
                  <input
                    type="number"
                    value={shippingFee || ''}
                    onChange={(e) => setShippingFee(Number(e.target.value) || 0)}
                    placeholder="۰"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none text-left"
                    dir="ltr"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                توضیحات و پیام به مشتری (پایین فاکتور)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 outline-none resize-none"
              />
            </div>
          </div>

          {/* Section 5: Payment Account & Bank Card Selection */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">
                  ۵
                </span>
                اطلاعات حساب بانکی و کارت واریز وجه
              </h3>

              <button
                type="button"
                onClick={() => navigate('payment-accounts')}
                className="text-[11px] text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 transition-colors"
              >
                <span>مدیریت حساب‌ها</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>

            {/* Toggle show/hide payment info */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPaymentInfo}
                  onChange={(e) => setShowPaymentInfo(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300"
                />
                <div>
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                    <span>درج اطلاعات پرداخت بانکی در فاکتور و فایل PDF</span>
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    شماره کارت، شماره شبا و نام صاحب حساب انتخاب‌شده در انتهای فاکتور درج خواهد شد
                  </p>
                </div>
              </label>
            </div>

            {showPaymentInfo && (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  انتخاب حساب بانکی یا کارت جهت واریز مشتری:
                </label>

                {paymentAccounts.filter((a) => a.isActive).length === 0 ? (
                  <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl text-center space-y-2">
                    <p className="text-xs font-semibold text-amber-800">
                      هیچ حساب بانکی یا کارت فعالی ثبت نشده است.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('payment-accounts')}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>افزودن حساب بانکی جدید</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {paymentAccounts
                      .filter((a) => a.isActive)
                      .map((acc) => {
                        const isSelected = selectedPaymentAccountId === acc.id;
                        return (
                          <div
                            key={acc.id}
                            onClick={() => setSelectedPaymentAccountId(acc.id)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-2 relative ${
                              isSelected
                                ? 'bg-blue-50/50 border-blue-500 ring-2 ring-blue-500/20 shadow-2xs'
                                : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isSelected
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {acc.type === 'bank_card' ? (
                                    <CreditCard className="w-3.5 h-3.5" />
                                  ) : (
                                    <Landmark className="w-3.5 h-3.5" />
                                  )}
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-slate-900 leading-tight">
                                    {acc.title}
                                  </h4>
                                  <span className="text-[10px] text-slate-500">
                                    بانک {acc.bankName}
                                  </span>
                                </div>
                              </div>

                              {isSelected && (
                                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                                  <Check className="w-3 h-3" />
                                </span>
                              )}
                            </div>

                            <div className="pt-1.5 border-t border-slate-100 text-[11px] space-y-0.5">
                              {acc.cardNumber && (
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-400 text-[10px]">کارت:</span>
                                  <span
                                    className="font-mono font-bold text-slate-800 tracking-wider text-[11px]"
                                    dir="ltr"
                                  >
                                    {formatCardNumber(acc.cardNumber)}
                                  </span>
                                </div>
                              )}
                              {acc.iban && (
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-400 text-[10px]">شبا:</span>
                                  <span
                                    className="font-mono text-slate-700 text-[10px]"
                                    dir="ltr"
                                  >
                                    {formatIban(acc.iban)}
                                  </span>
                                </div>
                              )}
                              {acc.accountHolderName && (
                                <div className="flex justify-between items-center text-[10px] text-slate-500">
                                  <span>به‌نام:</span>
                                  <span className="font-semibold text-slate-700 truncate max-w-[140px]">
                                    {acc.accountHolderName}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* PREVIEW & TEMPLATE CUSTOMIZATION SECTION (Takes 5 cols on XL) */}
        <div
          className={`space-y-4 ${
            activeTab === 'preview' ? 'block' : 'hidden xl:block'
          } xl:col-span-5 sticky top-20`}
        >
          {/* Template & Color Selector Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
            <div>
              <span className="text-xs font-bold text-slate-800 block mb-1.5">
                انتخاب قالب پیش‌نمایش (۱۰ قالب استاندارد):
              </span>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value as InvoiceTemplateType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 focus:border-blue-500 outline-none"
              >
                <optgroup label="قالب‌های عمودی (Portrait)">
                  <option value="vertical-modern">عمودی مدرن (پیشنهادی)</option>
                  <option value="vertical-classic">عمودی دارایی رسمی ماده ۱۹</option>
                  <option value="vertical-minimal">عمودی مینیمال</option>
                  <option value="vertical-simple">عمودی ساده فروشگاهی</option>
                  <option value="vertical-elegant">عمودی شرکتی شیک</option>
                </optgroup>
                <optgroup label="قالب‌های افقی (Landscape)">
                  <option value="horizontal-modern">افقی مدرن</option>
                  <option value="horizontal-classic">افقی رسمی شرکتی</option>
                  <option value="horizontal-minimal">افقی مینیمال</option>
                  <option value="horizontal-compact">افقی فشرده پر آیتم</option>
                  <option value="horizontal-creative">افقی نوآورانه</option>
                </optgroup>
              </select>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-800">رنگ سازمانی:</span>
              <div className="flex items-center gap-2">
                {['#2563EB', '#0D9488', '#059669', '#D97706', '#4F46E5', '#1E293B'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccentColor(c)}
                    className={`w-6 h-6 rounded-full border transition-transform ${
                      accentColor === c ? 'scale-125 ring-2 ring-slate-900' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Scaled Live Document Preview Container */}
          <div className="bg-slate-100/90 p-3 sm:p-4 rounded-2xl border border-slate-200 max-h-[75vh] overflow-y-auto shadow-inner">
            <div className="origin-top transition-all">
              <PrintableInvoice
                invoice={liveDoc as any}
                business={{
                  ...business,
                  accentColor,
                }}
                template={template}
                showStamp={showStamp}
                showSignature={showSignature}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Selector Modal */}
      <Modal
        isOpen={isCatalogPickerOpen}
        onClose={() => setIsCatalogPickerOpen(false)}
        title="انتخاب از فهرست کالاها و خدمات"
        subtitle="با کلیک روی هر مورد، اطلاعات به صورت خودکار در فاکتور درج می‌شود"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="جستجو در انبار کالا و خدمات..."
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                className="w-full pl-4 pr-9 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 outline-none"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setCatalogCategoryFilter('all')}
                className={`px-2.5 py-1 rounded-lg ${catalogCategoryFilter === 'all' ? 'bg-white font-bold text-slate-900 shadow-2xs' : 'text-slate-600'}`}
              >
                همه
              </button>
              <button
                type="button"
                onClick={() => setCatalogCategoryFilter('product')}
                className={`px-2.5 py-1 rounded-lg ${catalogCategoryFilter === 'product' ? 'bg-white font-bold text-slate-900 shadow-2xs' : 'text-slate-600'}`}
              >
                کالاها
              </button>
              <button
                type="button"
                onClick={() => setCatalogCategoryFilter('service')}
                className={`px-2.5 py-1 rounded-lg ${catalogCategoryFilter === 'service' ? 'bg-white font-bold text-slate-900 shadow-2xs' : 'text-slate-600'}`}
              >
                خدمات
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {filteredCatalog.map((prod) => (
              <div
                key={prod.id}
                onClick={() => selectProductFromCatalog(prod)}
                className="p-3 hover:bg-blue-50/50 cursor-pointer rounded-xl flex items-center justify-between gap-3 group transition-colors"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                      {prod.name}
                    </h4>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 font-mono">
                      {prod.sku}
                    </span>
                    {prod.type === 'service' && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 font-bold">
                        خدمت
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{prod.description}</p>
                </div>
                <div className="text-left shrink-0">
                  <span className="font-bold text-xs font-mono text-slate-900 block">
                    {formatCurrency(prod.unitPrice)}
                  </span>
                  <span className="text-[10px] text-slate-400">واحد: {prod.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* Quick Customer Creation Modal */}
      <Modal
        isOpen={isNewCustomerModalOpen}
        onClose={() => setIsNewCustomerModalOpen(false)}
        title="تعریف سریع مشتری جدید"
        subtitle="مشتری پس از ثبت مستقیماً برای این سند انتخاب خواهد شد"
        maxWidth="md"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">نوع مشتری</label>
              <select
                value={newCustomerForm.type}
                onChange={(e) =>
                  setNewCustomerForm((p) => ({ ...p, type: e.target.value as any }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="individual">حقیقی (فردی)</option>
                <option value="business">حقوقی (شرکت)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نام مشتری یا شرکت <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newCustomerForm.name}
                onChange={(e) => setNewCustomerForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">شماره تماس</label>
              <input
                type="text"
                value={newCustomerForm.phone}
                onChange={(e) => setNewCustomerForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">شناسه ملی / کد ملی</label>
              <input
                type="text"
                value={newCustomerForm.nationalId}
                onChange={(e) => setNewCustomerForm((p) => ({ ...p, nationalId: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">نشانی</label>
            <textarea
              rows={2}
              value={newCustomerForm.address}
              onChange={(e) => setNewCustomerForm((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsNewCustomerModalOpen(false)}
              className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md"
            >
              ثبت مشتری
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
