import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Customer, Product, InvoiceItem, InvoiceTemplateType, TemplateOrientation, Invoice, Quotation } from '../types';
import { formatCurrency, formatPersianNumber, numberToWordsPersian } from '../data/mockData';
import { ScaledInvoicePreview } from '../components/invoice/ScaledInvoicePreview';
import { TemplatePreviewSelector } from '../components/invoice/TemplatePreviewSelector';
import { SharePdfModal } from '../components/mobile/SharePdfModal';
import { BottomSheet } from '../components/mobile/BottomSheet';
import { normalizeTemplateId } from '../data/templateRegistry';
import { formatCardNumber, formatIban } from '../data/iranianBanks';
import { invoiceService, quotationService } from '../services';
import {
  ChevronRight,
  ChevronLeft,
  Search,
  Plus,
  Trash2,
  Check,
  UserCheck,
  UserPlus,
  Package,
  Stamp,
  PenTool,
  CreditCard,
  Landmark,
} from 'lucide-react';

export const MobileInvoiceWizard: React.FC = () => {
  const {
    creatingDocumentType,
    setCreatingDocumentType,
    editingInvoiceId,
    invoices,
    quotations,
    customers,
    products,
    business,
    paymentAccounts,
    addInvoice,
    updateInvoice,
    addQuotation,
    updateQuotation,
    addCustomer,
    selectedCustomerId,
    navigate,
    showToast,
  } = useApp();

  const editingDoc: { doc: Invoice | Quotation; kind: 'invoice' | 'quotation' } | null = useMemo(() => {
    if (!editingInvoiceId) return null;
    const inv = invoices.find((i) => i.id === editingInvoiceId);
    if (inv) {
      const kind =
        inv.documentType === 'quotation' ||
        String(inv.number || '').startsWith('QOT') ||
        String(inv.number || '').startsWith('PRE')
          ? 'quotation'
          : 'invoice';
      return { doc: inv, kind };
    }
    const quo = quotations.find((q) => q.id === editingInvoiceId);
    if (quo) return { doc: quo, kind: 'quotation' };
    return null;
  }, [editingInvoiceId, invoices, quotations]);

  const isEditing = !!editingDoc;
  const isQuotation = editingDoc ? editingDoc.kind === 'quotation' : creatingDocumentType === 'quotation';
  const docTitle = isQuotation ? 'فاکتور پیش‌فروش' : 'فاکتور فروش';

  // Step state: 1 to 5
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(() => {
    if (editingDoc?.doc.customer) return editingDoc.doc.customer;
    if (selectedCustomerId) {
      return customers.find((c) => c.id === selectedCustomerId) || null;
    }
    return null;
  });

  const [customerSearch, setCustomerSearch] = useState('');
  const [isNewCustomerOpen, setIsNewCustomerOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustCompany, setNewCustCompany] = useState('');

  // Items State
  const [items, setItems] = useState<InvoiceItem[]>(() => editingDoc?.doc.items || []);
  const [productSearch, setProductSearch] = useState('');
  const [isCustomItemOpen, setIsCustomItemOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [customUnit, setCustomUnit] = useState('عدد');

  // Info State
  const todayPersian = '۱۴۰۴/۰۱/۲۵';
  const invoicePrefix = business.invoicePrefix || 'INV-';
  const [invoiceNumber, setInvoiceNumber] = useState(() => {
    if (editingDoc?.doc.number) return editingDoc.doc.number;
    return isQuotation
      ? quotationService.generateNextQuotationNumber('PRE-')
      : invoiceService.generateNextInvoiceNumber(invoicePrefix);
  });
  const [issueDate, setIssueDate] = useState(() => editingDoc?.doc.issueDate || todayPersian);
  const [dueDate, setDueDate] = useState(
    () => (editingDoc?.doc as any)?.dueDate || (editingDoc?.doc as any)?.validUntil || '۱۴۰۴/۰۲/۲۵'
  );
  const [paymentTerms, setPaymentTerms] = useState(
    () => (editingDoc?.doc as any)?.paymentTerms || 'واریز به حساب پس از تایید فاکتور'
  );
  const [notes, setNotes] = useState(
    () => editingDoc?.doc.notes || 'کالاها و خدمات تحویل شده با شرایط و گارانتی معتبر پشتیبانی می‌گردند.'
  );

  // Financial State
  const editingItemsDisc = (editingDoc?.doc.items || []).reduce(
    (sum, it) => sum + (Number(it.discount) || 0),
    0
  );
  const [discountAmount, setDiscountAmount] = useState<number>(() =>
    Math.max(0, (editingDoc?.doc.discountTotal || 0) - editingItemsDisc)
  );
  const [isTaxEnabled, setIsTaxEnabled] = useState<boolean>(() =>
    editingDoc ? (editingDoc.doc.taxTotal || 0) > 0 : true
  );
  const [taxRate] = useState<number>(business.taxRate ?? 10);
  const [shippingFee, setShippingFee] = useState<number>(() =>
    Math.max(0, (editingDoc?.doc as any)?.shippingFee || 0)
  );

  // Payment Account Selection State
  const defaultPayAcc =
    paymentAccounts.find((a) => a.isDefault && a.isActive) ||
    paymentAccounts.find((a) => a.isActive);
  const [selectedPaymentAccountId, setSelectedPaymentAccountId] = useState<string>(
    () => editingDoc?.doc.paymentAccountId || defaultPayAcc?.id || ''
  );
  const [showPaymentInfo, setShowPaymentInfo] = useState<boolean>(
    () => editingDoc?.doc.showPaymentInfo ?? true
  );

  // Template & Signature State (strictly 2 templates: vertical-classic / horizontal-classic)
  const initialHoriz =
    editingDoc?.doc.orientation === 'horizontal' ||
    editingDoc?.doc.template?.startsWith('horizontal-') ||
    (!editingDoc && (business.defaultOrientation === 'horizontal' || business.defaultTemplate?.startsWith('horizontal-')));

  const [selectedOrientation, setSelectedOrientation] = useState<TemplateOrientation>(
    initialHoriz ? 'horizontal' : 'vertical'
  );
  const [selectedTemplate, setSelectedTemplate] = useState<InvoiceTemplateType>(
    initialHoriz ? 'horizontal-classic' : normalizeTemplateId(business.defaultTemplate)
  );
  const [showStamp, setShowStamp] = useState<boolean>(
    () => editingDoc?.doc.showStamp ?? business.showStampByDefault ?? true
  );
  const [showSignature, setShowSignature] = useState<boolean>(
    () => editingDoc?.doc.showSignature ?? business.showSignatureByDefault ?? true
  );

  // Result state
  const [createdInvoice, setCreatedInvoice] = useState<any | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Keep prefix in sync when toggling document type during creation
  useEffect(() => {
    if (isEditing) return;
    setInvoiceNumber(
      isQuotation
        ? quotationService.generateNextQuotationNumber('PRE-')
        : invoiceService.generateNextInvoiceNumber(invoicePrefix)
    );
  }, [isQuotation, isEditing, invoicePrefix]);

  // Filter customers
  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return customers;
    return customers.filter(
      (c) =>
        c.name.includes(customerSearch) ||
        (c.companyName && c.companyName.includes(customerSearch)) ||
        c.phone.includes(customerSearch)
    );
  }, [customers, customerSearch]);

  // Filter products
  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return products;
    return products.filter(
      (p) =>
        p.name.includes(productSearch) ||
        (p.sku && p.sku.toLowerCase().includes(productSearch.toLowerCase()))
    );
  }, [products, productSearch]);

  // Synced items reflecting VAT toggle & consistent line totals
  const syncedItems = useMemo(() => {
    return items.map((it) => {
      const qty = Math.max(1, Number(it.quantity) || 1);
      const price = Math.max(0, Number(it.unitPrice) || 0);
      const disc = Math.min(qty * price, Math.max(0, Number(it.discount) || 0));
      const effectiveTaxRate = isTaxEnabled
        ? it.taxRate && it.taxRate > 0
          ? it.taxRate
          : taxRate
        : 0;
      const afterDisc = qty * price - disc;
      const tax = Math.round((afterDisc * effectiveTaxRate) / 100);
      return {
        ...it,
        quantity: qty,
        unitPrice: price,
        discount: disc,
        taxRate: effectiveTaxRate,
        total: afterDisc + tax,
      };
    });
  }, [items, isTaxEnabled, taxRate]);

  // Totals calculations (matching invoiceService/quotationService)
  const subtotal = useMemo(() => {
    return syncedItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }, [syncedItems]);

  const itemsDiscountTotal = useMemo(() => {
    return syncedItems.reduce((sum, item) => sum + (item.discount || 0), 0);
  }, [syncedItems]);

  const safeExtraDiscount = useMemo(() => {
    const afterItemsDisc = Math.max(0, subtotal - itemsDiscountTotal);
    return Math.min(afterItemsDisc, Math.max(0, Number(discountAmount) || 0));
  }, [subtotal, itemsDiscountTotal, discountAmount]);

  const totalDiscount = itemsDiscountTotal + safeExtraDiscount;

  const taxTotal = useMemo(() => {
    if (!isTaxEnabled) return 0;
    const afterItemsDisc = Math.max(0, subtotal - itemsDiscountTotal);
    const rawItemsTax = syncedItems.reduce((sum, it) => {
      const base = it.quantity * it.unitPrice - (it.discount || 0);
      return sum + (base * (it.taxRate || 0)) / 100;
    }, 0);
    const scale = afterItemsDisc > 0 ? Math.max(0, afterItemsDisc - safeExtraDiscount) / afterItemsDisc : 1;
    return Math.round(rawItemsTax * scale);
  }, [syncedItems, subtotal, itemsDiscountTotal, safeExtraDiscount, isTaxEnabled]);

  const safeShippingFee = Math.max(0, Number(shippingFee) || 0);

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal - totalDiscount + taxTotal + safeShippingFee);
  }, [subtotal, totalDiscount, taxTotal, safeShippingFee]);

  // Add product to items
  const handleAddProduct = (prod: Product) => {
    const existingIndex = items.findIndex((it) => it.productId === prod.id);
    if (existingIndex > -1) {
      const updated = [...items];
      const nextQty = updated[existingIndex].quantity + 1;
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: nextQty,
        total: nextQty * updated[existingIndex].unitPrice,
      };
      setItems(updated);
    } else {
      const newItem: InvoiceItem = {
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        productId: prod.id,
        title: prod.name,
        description: prod.description || '',
        quantity: 1,
        unit: prod.unit || 'عدد',
        unitPrice: Math.max(0, prod.unitPrice),
        discount: 0,
        discountType: 'fixed',
        taxRate: isTaxEnabled ? (prod.taxRate ?? taxRate) : 0,
        total: Math.max(0, prod.unitPrice),
      };
      setItems((prev) => [...prev, newItem]);
    }
  };

  // Add custom manual item
  const handleAddCustomItem = () => {
    const cleanPrice = Math.max(0, Number(customPrice) || 0);
    if (!customTitle.trim() || cleanPrice <= 0) {
      showToast('خطا', 'عنوان و قیمت معتبر وارد نمایید', 'error');
      return;
    }
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      title: customTitle.trim(),
      quantity: 1,
      unit: customUnit.trim() || 'عدد',
      unitPrice: cleanPrice,
      discount: 0,
      discountType: 'fixed',
      taxRate: isTaxEnabled ? taxRate : 0,
      total: cleanPrice,
    };
    setItems((prev) => [...prev, newItem]);
    setCustomTitle('');
    setCustomPrice(0);
    setIsCustomItemOpen(false);
  };

  // Quantity Change
  const handleQuantityChange = (index: number, delta: number) => {
    const updated = [...items];
    const newQty = updated[index].quantity + delta;
    if (newQty <= 0) {
      setItems(updated.filter((_, i) => i !== index));
    } else {
      updated[index] = {
        ...updated[index],
        quantity: newQty,
        total: newQty * updated[index].unitPrice,
      };
      setItems(updated);
    }
  };

  // Remove Item
  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  // Quick Add Customer Submit
  const handleCreateCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustPhone.trim()) {
      showToast('خطا', 'لطفاً نام و تلفن مشتری را وارد کنید', 'error');
      return;
    }
    try {
      const created = addCustomer({
        name: newCustName.trim(),
        companyName: newCustCompany.trim() || undefined,
        phone: newCustPhone.trim(),
        type: newCustCompany.trim() ? 'business' : 'individual',
      });
      setSelectedCustomer(created);
      setNewCustName('');
      setNewCustPhone('');
      setNewCustCompany('');
      setIsNewCustomerOpen(false);
    } catch {
      // toast is already shown by AppContext
    }
  };

  // Final Action: ذخیره / ویرایش و ساخت PDF
  const handleFinalizeDocument = () => {
    if (!syncedItems.length) {
      showToast('خطا', 'حداقل یک قلم کالا یا خدمات باید اضافه شود', 'error');
      setCurrentStep(2);
      return;
    }

    const customerObj = selectedCustomer || {
      id: 'cust-direct',
      name: 'مشتری آزاد و مستقیم',
      phone: '---',
      type: 'individual' as const,
      createdAt: todayPersian,
    };

    const payload = {
      documentType: isQuotation ? ('quotation' as const) : ('invoice' as const),
      number: invoiceNumber.trim() || (isQuotation ? 'PRE-1001' : 'INV-1001'),
      customerId: customerObj.id,
      customer: customerObj,
      issueDate,
      dueDate,
      validUntil: dueDate,
      currency: 'ریال',
      items: syncedItems,
      subtotal,
      discountTotal: safeExtraDiscount,
      taxTotal,
      shippingFee: safeShippingFee,
      grandTotal,
      paidAmount: editingDoc ? (editingDoc.doc as any).paidAmount || 0 : 0,
      status: editingDoc
        ? editingDoc.doc.status
        : isQuotation
        ? ('sent' as const)
        : ('draft' as const),
      paymentTerms,
      paymentAccountId: selectedPaymentAccountId,
      showPaymentInfo,
      notes,
      template: selectedTemplate,
      orientation: selectedOrientation,
      showStamp,
      showSignature,
      accentColor: '#7261DF',
    };

    if (editingDoc) {
      const existsInQuotations = quotations.some((q) => q.id === editingDoc.doc.id);
      if (existsInQuotations) {
        const updated = updateQuotation(editingDoc.doc.id, payload as any);
        setCreatedInvoice({ ...updated, documentType: 'quotation' });
      } else {
        const updated = updateInvoice(editingDoc.doc.id, payload as any);
        setCreatedInvoice(updated);
      }
    } else if (isQuotation) {
      const q = addQuotation(payload as any);
      setCreatedInvoice({ ...q, documentType: 'quotation' });
    } else {
      const inv = addInvoice(payload);
      setCreatedInvoice(inv);
    }

    setIsShareModalOpen(true);
  };

  // Active payment account snapshot for live preview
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

  // Synthetic invoice preview object for step 5
  const previewInvoiceData: any = {
    id: 'preview',
    documentType: isQuotation ? 'quotation' : 'invoice',
    number: invoiceNumber,
    customerId: selectedCustomer?.id || 'cust-direct',
    customer: selectedCustomer || {
      id: 'cust-direct',
      name: 'مشتری آزاد و مستقیم',
      phone: '---',
      type: 'individual',
      createdAt: todayPersian,
    },
    issueDate,
    dueDate,
    currency: 'ریال',
    items: syncedItems,
    subtotal,
    discountTotal: totalDiscount,
    taxTotal,
    shippingFee: safeShippingFee,
    grandTotal,
    paidAmount: 0,
    status: 'draft',
    paymentTerms,
    paymentAccountId: selectedPaymentAccountId,
    showPaymentInfo,
    paymentSnapshot,
    notes,
    template: selectedTemplate,
    accentColor: '#7261DF',
  };

  // Steps definition
  const stepsList = [
    { num: 1, label: 'مشتری' },
    { num: 2, label: 'اقلام' },
    { num: 3, label: 'اطلاعات' },
    { num: 4, label: 'مبلغ' },
    { num: 5, label: 'پیش‌نمایش' },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#FAF8FF] min-h-full">
      {/* Wizard Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#ECE7F8] px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => {
              if (currentStep > 1) {
                setCurrentStep(currentStep - 1);
              } else {
                navigate('home');
              }
            }}
            className="w-8 h-8 rounded-xl bg-[#F4F0FC] hover:bg-[#ECE6FE] active:scale-95 flex items-center justify-center text-[#5342B8] transition-colors"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          <div className="text-center">
            <span className="text-xs font-black text-[#241D42]">
              {isEditing ? `ویرایش ${docTitle}` : `صدور ${docTitle} جدید`}
            </span>
            <span className="text-[10px] text-[#6A608E] block">
              مرحله {formatPersianNumber(currentStep)} از ۵: {stepsList[currentStep - 1].label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-xs text-rose-500 font-bold hover:text-rose-600 px-1 py-1"
          >
            انصراف
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="grid grid-cols-5 gap-1.5 px-1">
          {stepsList.map((step) => {
            const isDone = currentStep > step.num;
            const isCurrent = currentStep === step.num;
            return (
              <div
                key={step.num}
                onClick={() => {
                  if (isDone) setCurrentStep(step.num);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isCurrent
                    ? 'bg-[#7261DF]'
                    : isDone
                    ? 'bg-[#B9ADF3] cursor-pointer'
                    : 'bg-[#ECE7F8]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Wizard Step Body */}
      <div className="flex-1 p-4 pb-6">
        {/* STEP 1: انتخاب مشتری و نوع سند */}
        {currentStep === 1 && (
          <div className="space-y-4">
            {!isEditing && (
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFEBF9] rounded-2xl">
                <button
                  type="button"
                  onClick={() => setCreatingDocumentType('invoice')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    !isQuotation
                      ? 'bg-white text-[#5342B8] shadow-2xs'
                      : 'text-[#6A608E] hover:text-[#241D42]'
                  }`}
                >
                  فاکتور فروش
                </button>
                <button
                  type="button"
                  onClick={() => setCreatingDocumentType('quotation')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    isQuotation
                      ? 'bg-white text-[#5342B8] shadow-2xs'
                      : 'text-[#6A608E] hover:text-[#241D42]'
                  }`}
                >
                  فاکتور پیش‌فروش
                </button>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-[#241D42]">انتخاب مشتری</h2>
                <p className="text-xs text-[#6A608E] mt-0.5">
                  مشتری مورد نظر را انتخاب نموده یا مشتری جدید بسازید
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsNewCustomerOpen(true)}
                className="flex items-center gap-1 py-2 px-3 rounded-xl bg-[#F4F0FC] text-[#5342B8] hover:bg-[#ECE6FE] active:scale-95 text-xs font-bold transition-all"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>مشتری جدید</span>
              </button>
            </div>

            {/* Quick Customer Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="جستجوی مشتری با نام یا تلفن..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                className="w-full pl-3 pr-9 py-2.5 rounded-2xl bg-white border border-[#E6E0F5] text-xs text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
              />
              <Search className="w-4 h-4 text-[#8B82AC] absolute right-3 top-3" />
            </div>

            {/* Direct Customer (Option without saving) */}
            <div
              onClick={() => setSelectedCustomer(null)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                selectedCustomer === null
                  ? 'bg-[#F5F2FF] border-[#7261DF] shadow-2xs'
                  : 'bg-white border-[#ECE7F8] hover:bg-[#FAF8FF]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    selectedCustomer === null
                      ? 'bg-[#7261DF] text-white'
                      : 'bg-[#F4F0FC] text-[#6A608E]'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#241D42]">مشتری آزاد و مستقیم</h4>
                  <p className="text-[10px] text-[#6A608E]">بدون ثبت نام اختصاصی خریدار</p>
                </div>
              </div>
              {selectedCustomer === null && (
                <div className="w-5 h-5 rounded-full bg-[#7261DF] text-white flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              )}
            </div>

            {/* Customers List */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-bold text-[#6A608E] block px-1">
                مشتریان ثبت‌شده ({formatPersianNumber(filteredCustomers.length)}):
              </span>

              {filteredCustomers.map((cust) => {
                const isSelected = selectedCustomer?.id === cust.id;
                return (
                  <div
                    key={cust.id}
                    onClick={() => setSelectedCustomer(cust)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#F5F2FF] border-[#7261DF] shadow-2xs'
                        : 'bg-white border-[#ECE7F8] hover:bg-[#FAF8FF]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#241D42]">{cust.name}</span>
                        {cust.companyName && (
                          <span className="text-[10px] text-[#6A608E] font-medium">
                            ({cust.companyName})
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-[#6A608E] mt-0.5 block">
                        {cust.phone}
                      </span>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-[#7261DF] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: افزودن اقلام */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-[#241D42]">افزودن اقلام فاکتور</h2>
                <p className="text-xs text-[#6A608E] mt-0.5">
                  کالاها و خدمات را انتخاب کرده یا ردیف دلخواه اضافه کنید
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCustomItemOpen(true)}
                className="flex items-center gap-1 py-2 px-3 rounded-xl bg-[#7261DF] text-white hover:bg-[#6250D0] active:scale-95 text-xs font-bold transition-all shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>ردیف دستی</span>
              </button>
            </div>

            {/* Selected Items Card List */}
            {items.length > 0 ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-[#4A426E]">
                    اقلام اضافه شده ({formatPersianNumber(items.length)} ردیف):
                  </span>
                  <span className="text-xs font-bold font-mono text-[#5342B8]">
                    مجموع: {formatCurrency(subtotal)}
                  </span>
                </div>

                {items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="bg-white p-3.5 rounded-2xl border border-[#ECE7F8] shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-[#241D42]">{item.title}</h4>
                        <span className="text-[11px] font-mono text-[#6A608E] mt-0.5 block">
                          فی واحد: {formatCurrency(item.unitPrice)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quantity Selector & Line Total */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#F4F0FC]">
                      {/* +/- Quantity Buttons */}
                      <div className="flex items-center gap-2 bg-[#F4F0FC] rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(idx, -1)}
                          className="w-7 h-7 rounded-lg bg-white shadow-2xs hover:bg-[#FAF8FF] active:scale-90 flex items-center justify-center font-bold text-[#241D42] text-sm"
                        >
                          -
                        </button>
                        <span className="font-mono font-bold text-xs min-w-[24px] text-center text-[#241D42]">
                          {formatPersianNumber(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(idx, 1)}
                          className="w-7 h-7 rounded-lg bg-white shadow-2xs hover:bg-[#FAF8FF] active:scale-90 flex items-center justify-center font-bold text-[#241D42] text-sm"
                        >
                          +
                        </button>
                      </div>

                      {/* Total */}
                      <div className="text-left font-mono font-bold text-xs text-[#241D42]">
                        {formatCurrency(item.total)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center bg-[#F5F2FF] rounded-2xl border border-dashed border-[#D3C7FA]">
                <Package className="w-8 h-8 text-[#7261DF] mx-auto mb-2 opacity-70" />
                <p className="text-xs font-bold text-[#241D42]">هنوز آیتمی اضافه نشده است</p>
                <p className="text-[11px] text-[#6A608E] mt-0.5">
                  از فهرست زیر کالا یا خدمت مورد نظر را لمس نمایید
                </p>
              </div>
            )}

            {/* Product Quick Picker List */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold text-[#6A608E] block px-1">
                انتخاب سریع از محصولات:
              </span>

              <div className="relative">
                <input
                  type="text"
                  placeholder="جستجوی محصول یا خدمت..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-3 pr-9 py-2.5 rounded-2xl bg-white border border-[#E6E0F5] text-xs text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
                />
                <Search className="w-4 h-4 text-[#8B82AC] absolute right-3 top-3" />
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => handleAddProduct(prod)}
                    className="p-3 rounded-xl bg-white border border-[#ECE7F8] hover:border-[#B9ADF3] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <h5 className="text-xs font-bold text-[#241D42]">{prod.name}</h5>
                      <span className="text-[10px] text-[#6A608E]">
                        واحد: {prod.unit || 'عدد'}
                      </span>
                    </div>
                    <div className="text-left flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#5342B8]">
                        {formatCurrency(prod.unitPrice)}
                      </span>
                      <div className="w-6 h-6 rounded-full bg-[#F4F0FC] text-[#5342B8] flex items-center justify-center font-bold text-xs">
                        +
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: اطلاعات فاکتور */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-black text-[#241D42]">مشخصات و تاریخ فاکتور</h2>
              <p className="text-xs text-[#6A608E] mt-0.5">
                شماره، تاریخ صدور، مهلت تسویه و توضیحات
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#ECE7F8] shadow-2xs space-y-3.5">
              {/* Invoice Number */}
              <div>
                <label className="block text-[11px] font-bold text-[#4A426E] mb-1">
                  شماره فاکتور / سریال
                </label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono font-bold text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
                />
              </div>

              {/* Dates Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#4A426E] mb-1">
                    تاریخ صدور
                  </label>
                  <input
                    type="text"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#4A426E] mb-1">
                    تاریخ سررسید
                  </label>
                  <input
                    type="text"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
                  />
                </div>
              </div>

              {/* Payment Terms */}
              <div>
                <label className="block text-[11px] font-bold text-[#4A426E] mb-1">
                  شرایط تسویه و پرداخت
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {['تسویه نقدی', 'واریز به حساب', 'سررسید ۱۵ روزه', 'سررسید ۳۰ روزه'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPaymentTerms(t)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-medium border transition-all text-center ${
                        paymentTerms === t
                          ? 'bg-[#F5F2FF] border-[#7261DF] text-[#5342B8] font-bold'
                          : 'bg-[#FAF8FF] border-[#ECE7F8] text-[#4A426E]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6E0F5] text-xs text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
                  placeholder="شرایط دلخواه..."
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-bold text-[#4A426E] mb-1">
                  توضیحات و شرایط پاورقی فاکتور
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6E0F5] text-xs text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] resize-none"
                  placeholder="شرایط گارانتی، تحویل و..."
                />
              </div>

              {/* Payment Account Selection */}
              <div className="pt-3 border-t border-[#F4F0FC] space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showPaymentInfo}
                      onChange={(e) => setShowPaymentInfo(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#7261DF] border-[#D7CEF0]"
                    />
                    <span className="text-xs font-bold text-[#241D42] flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-[#7261DF]" />
                      <span>درج حساب بانکی جهت واریز</span>
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => navigate('payment-accounts')}
                    className="text-[10px] text-[#5342B8] font-bold hover:underline"
                  >
                    مدیریت حساب‌ها
                  </button>
                </div>

                {showPaymentInfo && (
                  <div className="space-y-2 pt-1">
                    {paymentAccounts.filter((a) => a.isActive).length === 0 ? (
                      <div className="p-3 bg-[#FFF8EB] rounded-xl border border-[#F3DFB4] text-center">
                        <p className="text-[11px] text-[#8E6114] font-semibold mb-2">
                          هیچ حساب بانکی یا کارت فعالی ثبت نشده است.
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('payment-accounts')}
                          className="px-3 py-1 bg-[#7261DF] text-white rounded-lg text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>افزودن حساب جدید</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {paymentAccounts
                          .filter((a) => a.isActive)
                          .map((acc) => {
                            const isSelected = selectedPaymentAccountId === acc.id;
                            return (
                              <div
                                key={acc.id}
                                onClick={() => setSelectedPaymentAccountId(acc.id)}
                                className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                                  isSelected
                                    ? 'bg-[#F5F2FF] border-[#7261DF] ring-1 ring-[#7261DF]'
                                    : 'bg-[#FAF8FF] border-[#ECE7F8] hover:bg-[#F4F0FC]'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <div
                                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                      isSelected
                                        ? 'bg-[#7261DF] text-white'
                                        : 'bg-white text-[#6A608E] border border-[#ECE7F8]'
                                    }`}
                                  >
                                    {acc.type === 'bank_card' ? (
                                      <CreditCard className="w-3.5 h-3.5" />
                                    ) : (
                                      <Landmark className="w-3.5 h-3.5" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-[#241D42] truncate">
                                        {acc.title}
                                      </span>
                                      <span className="text-[10px] text-[#6A608E] shrink-0">
                                        ({acc.bankName})
                                      </span>
                                    </div>
                                    <div className="text-[10px] font-mono text-[#6A608E]" dir="ltr">
                                      {acc.cardNumber
                                        ? formatCardNumber(acc.cardNumber)
                                        : acc.iban
                                        ? formatIban(acc.iban)
                                        : acc.accountNumber}
                                    </div>
                                  </div>
                                </div>

                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                    isSelected
                                      ? 'border-[#7261DF] bg-[#7261DF] text-white'
                                      : 'border-[#D7CEF0] bg-white'
                                  }`}
                                >
                                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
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
          </div>
        )}

        {/* STEP 4: مبلغ و محاسبات */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-black text-[#241D42]">محاسبات مالی و تخفیف</h2>
              <p className="text-xs text-[#6A608E] mt-0.5">
                تخفیف، مالیات بر ارزش افزوده و مبلغ نهایی
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#ECE7F8] shadow-2xs space-y-4">
              {/* Subtotal preview */}
              <div className="flex justify-between items-center pb-3 border-b border-[#F4F0FC] text-xs">
                <span className="font-bold text-[#6A608E]">جمع اقلام ({formatPersianNumber(items.length)} ردیف):</span>
                <span className="font-mono font-bold text-[#241D42]">{formatCurrency(subtotal)}</span>
              </div>

              {/* Discount Input */}
              <div>
                <label className="block text-[11px] font-bold text-[#4A426E] mb-1">
                  مبلغ تخفیف (ریال)
                </label>
                <input
                  type="number"
                  min={0}
                  value={discountAmount || ''}
                  onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="۰ ریال"
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
                />
              </div>

              {/* VAT Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8FF] border border-[#ECE7F8]">
                <div>
                  <h4 className="text-xs font-bold text-[#241D42]">
                    مالیات بر ارزش افزوده ({formatPersianNumber(taxRate)}٪)
                  </h4>
                  <p className="text-[10px] text-[#6A608E]">محاسبه خودکار مالیات رسمی</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTaxEnabled(!isTaxEnabled)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    isTaxEnabled ? 'bg-[#7261DF]' : 'bg-[#D7CEF0]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform absolute top-0.5 ${
                      isTaxEnabled ? 'right-6' : 'right-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Shipping / Extra Fee */}
              <div>
                <label className="block text-[11px] font-bold text-[#4A426E] mb-1">
                  هزینه ارسال / حمل و نقل (اختیاری)
                </label>
                <input
                  type="number"
                  min={0}
                  value={shippingFee || ''}
                  onChange={(e) => setShippingFee(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="۰ ریال"
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
                />
              </div>

              {/* Real-time Calculation Summary */}
              <div className="bg-gradient-to-br from-[#F5F2FF] via-[#EFF7FD] to-[#FDF2F8] p-4 rounded-2xl border border-[#E4DCF7] space-y-2 text-xs">
                <div className="flex justify-between text-[#5F5586]">
                  <span>جمع کل:</span>
                  <span className="font-mono">{formatCurrency(subtotal)}</span>
                </div>
                {totalDiscount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>تخفیف:</span>
                    <span className="font-mono">- {formatCurrency(totalDiscount)}</span>
                  </div>
                )}
                {isTaxEnabled && (
                  <div className="flex justify-between text-[#5F5586]">
                    <span>مالیات ({formatPersianNumber(taxRate)}٪):</span>
                    <span className="font-mono">{formatCurrency(taxTotal)}</span>
                  </div>
                )}
                {safeShippingFee > 0 && (
                  <div className="flex justify-between text-[#5F5586]">
                    <span>حمل و نقل:</span>
                    <span className="font-mono">{formatCurrency(safeShippingFee)}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline font-black text-sm text-[#241D42] pt-2 border-t border-[#DCD3F2]">
                  <span>مبلغ قابل پرداخت:</span>
                  <span className="font-mono text-[#5342B8] text-base">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Persian Words Preview */}
              <div className="bg-[#FAF8FF] p-3 rounded-xl text-[11px] text-[#5F5586] border border-[#ECE7F8]">
                <strong className="text-[#241D42]">مبلغ به حروف: </strong>
                <span>{numberToWordsPersian(grandTotal)}</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: پیش‌نمایش، انتخاب قالب (عمودی/افقی) و مهر و امضا */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-black text-[#241D42]">انتخاب قالب و پیش‌نمایش سند</h2>
              <p className="text-xs text-[#6A608E] mt-0.5">
                طراحی قالب عمودی یا افقی را ببینید، انتخاب کنید و پیش از ثبت نهایی بررسی نمایید
              </p>
            </div>

            {/* 2-Template Live Preview Selector + Stamp & Signature */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#ECE7F8] shadow-2xs space-y-3">
              <TemplatePreviewSelector
                selectedOrientation={selectedOrientation}
                onSelectOrientation={(orientation, template) => {
                  setSelectedOrientation(orientation);
                  setSelectedTemplate(template);
                }}
                business={business}
                sampleInvoice={{
                  ...previewInvoiceData,
                  template: selectedTemplate,
                  orientation: selectedOrientation,
                  showStamp,
                  showSignature,
                }}
              />

              {/* Per-invoice Stamp & Signature toggles */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F4F0FC]">
                <button
                  type="button"
                  onClick={() => setShowStamp(!showStamp)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                    showStamp
                      ? 'border-[#7261DF] bg-[#F5F2FF] text-[#3F328F]'
                      : 'border-[#ECE7F8] bg-[#FAF8FF] text-[#7E74A0]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Stamp className="w-3.5 h-3.5" />
                    <span>درج مهر فروشگاه</span>
                  </div>
                  <div className={`w-4 h-4 rounded border flex items-center justify-center ${showStamp ? 'bg-[#7261DF] border-[#7261DF] text-white' : 'border-[#D7CEF0] bg-white'}`}>
                    {showStamp && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSignature(!showSignature)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                    showSignature
                      ? 'border-[#7261DF] bg-[#F5F2FF] text-[#3F328F]'
                      : 'border-[#ECE7F8] bg-[#FAF8FF] text-[#7E74A0]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5" />
                    <span>درج امضای رسمی</span>
                  </div>
                  <div className={`w-4 h-4 rounded border flex items-center justify-center ${showSignature ? 'bg-[#7261DF] border-[#7261DF] text-white' : 'border-[#D7CEF0] bg-white'}`}>
                    {showSignature && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>
              </div>
            </div>

            {/* Scaled Printable Preview Component Container */}
            <div className="bg-white rounded-3xl p-2 border border-[#ECE7F8] shadow-sm overflow-hidden">
              <ScaledInvoicePreview
                id="printable-invoice"
                invoice={{
                  ...previewInvoiceData,
                  template: selectedTemplate,
                  orientation: selectedOrientation,
                  showStamp,
                  showSignature,
                }}
                business={business}
                template={selectedTemplate}
                orientation={selectedOrientation}
                showStamp={showStamp}
                showSignature={showSignature}
              />
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#ECE7F8] p-3 shadow-[0_-4px_14px_rgba(91,73,198,0.06)]">
        <div className="flex items-center gap-2">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={() => setCurrentStep(currentStep - 1)}
              className="py-3 px-4 rounded-2xl border border-[#ECE7F8] bg-[#FAF8FF] hover:bg-[#F4F0FC] active:scale-95 text-[#5342B8] text-xs font-bold transition-all flex items-center justify-center gap-1"
            >
              <ChevronRight className="w-4 h-4" />
              <span>بازگشت</span>
            </button>
          )}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={() => {
                if (currentStep === 2 && items.length === 0) {
                  showToast('خطا', 'لطفاً حداقل یک قلم کالا یا خدمات اضافه کنید', 'error');
                  return;
                }
                setCurrentStep(currentStep + 1);
              }}
              className="flex-1 py-3 px-4 rounded-2xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-95 text-white text-xs font-bold shadow-md shadow-[#7261DF]/20 transition-all flex items-center justify-center gap-1.5"
            >
              <span>مرحله بعد</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalizeDocument}
              className="flex-1 py-3 px-4 rounded-2xl bg-[#7261DF] hover:bg-[#6250D0] active:scale-95 text-white text-xs font-black shadow-md shadow-[#7261DF]/25 transition-all flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{isEditing ? 'ذخیره تغییرات و دریافت PDF' : 'ساخت PDF و صدور نهایی'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Add Customer BottomSheet */}
      <BottomSheet
        isOpen={isNewCustomerOpen}
        onClose={() => setIsNewCustomerOpen(false)}
        title="ثبت سریع مشتری جدید"
        subtitle="مشخصات خریدار را برای ذخیره وارد کنید"
      >
        <form onSubmit={handleCreateCustomerSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#4A426E] mb-1">
              نام و نام خانوادگی خریدار *
            </label>
            <input
              type="text"
              required
              placeholder="مثال: رضا مرادی"
              value={newCustName}
              onChange={(e) => setNewCustName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A426E] mb-1">
              شماره موبایل یا تلفن *
            </label>
            <input
              type="tel"
              required
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              value={newCustPhone}
              onChange={(e) => setNewCustPhone(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-left"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A426E] mb-1">
              نام شرکت / کسب‌وکار (اختیاری)
            </label>
            <input
              type="text"
              placeholder="مثال: بازرگانی البرز"
              value={newCustCompany}
              onChange={(e) => setNewCustCompany(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7261DF] hover:bg-[#6250D0] text-white font-bold text-xs shadow-md shadow-[#7261DF]/20 transition-all mt-2"
          >
            ذخیره و انتخاب مشتری
          </button>
        </form>
      </BottomSheet>

      {/* Manual Custom Item BottomSheet */}
      <BottomSheet
        isOpen={isCustomItemOpen}
        onClose={() => setIsCustomItemOpen(false)}
        title="افزودن ردیف سفارشی"
        subtitle="ثبت قلم کالا یا خدمات اختصاصی در فاکتور"
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#4A426E] mb-1">
              شرح کالا یا خدمات *
            </label>
            <input
              type="text"
              placeholder="مثال: هزینه نصب و راه‌اندازی شبکه"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#4A426E] mb-1">
                قیمت واحد (ریال) *
              </label>
              <input
                type="number"
                min={0}
                placeholder="۱۰۰۰۰۰۰"
                value={customPrice || ''}
                onChange={(e) => setCustomPrice(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs font-mono text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A426E] mb-1">
                واحد
              </label>
              <input
                type="text"
                value={customUnit}
                onChange={(e) => setCustomUnit(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6E0F5] text-xs text-[#241D42] focus:outline-none focus:ring-2 focus:ring-[#7261DF]/20 focus:border-[#7261DF] text-center"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddCustomItem}
            className="w-full py-3 rounded-xl bg-[#7261DF] hover:bg-[#6250D0] text-white font-bold text-xs shadow-md shadow-[#7261DF]/20 transition-all mt-2"
          >
            افزودن به اقلام فاکتور
          </button>
        </div>
      </BottomSheet>

      {/* Share / PDF Modal when finished */}
      {createdInvoice && (
        <SharePdfModal
          isOpen={isShareModalOpen}
          onClose={() => {
            setIsShareModalOpen(false);
            navigate('invoices');
          }}
          invoice={createdInvoice}
          business={business}
        />
      )}
    </div>
  );
};
