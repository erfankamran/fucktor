import { Invoice, InvoiceItem, InvoiceStatus, Customer, PaymentSnapshot } from '../types';
import { storageAdapter } from '../db/storageAdapter';
import { initialInvoices } from '../data/mockData';
import { customerService } from './customerService';
import { paymentAccountService } from './paymentAccountService';

const COLLECTION = 'invoices';

export interface InvoiceFilter {
  search?: string;
  status?: InvoiceStatus | 'all';
  customerId?: string;
}

export class InvoiceService {
  private getStore(): Invoice[] {
    return storageAdapter.getItem<Invoice[]>(COLLECTION, initialInvoices);
  }

  private saveStore(invoices: Invoice[]): void {
    storageAdapter.setItem(COLLECTION, invoices);
  }

  /**
   * Generates next sequential invoice number like INV-1025, INV-1026...
   */
  public generateNextInvoiceNumber(prefix = 'INV-'): string {
    const list = this.getStore();
    let maxNumber = 1000;

    for (const inv of list) {
      if (inv.number && inv.number.includes('-')) {
        const numPart = parseInt(inv.number.split('-')[1], 10);
        if (!isNaN(numPart) && numPart > maxNumber) {
          maxNumber = numPart;
        }
      }
    }

    return `${prefix}${maxNumber + 1}`;
  }

  public getAll(filter?: InvoiceFilter): Invoice[] {
    let list = this.getStore();

    if (filter?.status && filter.status !== 'all') {
      list = list.filter((i) => i.status === filter.status);
    }

    if (filter?.customerId) {
      list = list.filter((i) => i.customerId === filter.customerId);
    }

    if (filter?.search && filter.search.trim()) {
      const q = filter.search.trim().toLowerCase();
      list = list.filter(
        (i) =>
          i.number.toLowerCase().includes(q) ||
          (i.customer?.name && i.customer.name.toLowerCase().includes(q)) ||
          (i.customer?.phone && i.customer.phone.includes(q)) ||
          (i.notes && i.notes.toLowerCase().includes(q))
      );
    }

    return list;
  }

  public getById(id: string): Invoice | undefined {
    return this.getStore().find((i) => i.id === id);
  }

  private syncCustomerStats(customerId?: string): void {
    if (!customerId || customerId === 'cust-direct') return;
    const all = this.getStore();
    const active = all.filter((i) => i.customerId === customerId && i.status !== 'cancelled');
    const totalSpent = active.reduce((sum, i) => sum + (Number(i.grandTotal) || 0), 0);
    customerService.recalculateStats(customerId, totalSpent, active.length);
  }

  private calculateTotals(rawItems: InvoiceItem[], rawExtraDiscount: number, rawShippingFee: number) {
    const itemsSnapshot: InvoiceItem[] = rawItems.map((item, idx) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const price = Math.max(0, Number(item.unitPrice) || 0);
      const disc = Math.min(qty * price, Math.max(0, Number(item.discount) || 0));
      const afterDisc = qty * price - disc;
      const taxRate = item.taxRate !== undefined ? Math.max(0, Number(item.taxRate) || 0) : 10;
      const tax = Math.round((afterDisc * taxRate) / 100);
      const total = afterDisc + tax;

      return {
        id: item.id || `item-${Date.now()}-${idx}`,
        productId: item.productId,
        title: item.title,
        description: item.description || '',
        quantity: qty,
        unit: item.unit || 'عدد',
        unitPrice: price,
        discount: disc,
        discountType: item.discountType || 'fixed',
        taxRate,
        total,
      };
    });

    const subtotal = itemsSnapshot.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
    const itemsDisc = itemsSnapshot.reduce((sum, it) => sum + (it.discount || 0), 0);
    const afterItemsDisc = Math.max(0, subtotal - itemsDisc);
    const extraDisc = Math.min(afterItemsDisc, Math.max(0, Number(rawExtraDiscount) || 0));
    const discountTotal = itemsDisc + extraDisc;

    const rawItemsTax = itemsSnapshot.reduce((sum, it) => {
      const base = it.quantity * it.unitPrice - (it.discount || 0);
      return sum + (base * (it.taxRate || 0)) / 100;
    }, 0);

    const taxScale = afterItemsDisc > 0 ? Math.max(0, afterItemsDisc - extraDisc) / afterItemsDisc : 1;
    const taxTotal = Math.round(rawItemsTax * taxScale);
    const shippingFee = Math.max(0, Number(rawShippingFee) || 0);
    const grandTotal = Math.max(0, subtotal - discountTotal + taxTotal + shippingFee);

    return {
      itemsSnapshot,
      subtotal,
      discountTotal,
      taxTotal,
      shippingFee,
      grandTotal,
    };
  }

  /**
   * Creates a deep snapshot of items and customer so historical changes never corrupt the invoice.
   */
  public create(data: Partial<Invoice>): Invoice {
    const list = this.getStore();

    // Snapshot Customer
    let customerSnapshot: Customer | undefined = data.customer;
    if (!customerSnapshot && data.customerId) {
      customerSnapshot = customerService.getById(data.customerId);
    }
    if (customerSnapshot) {
      customerSnapshot = { ...customerSnapshot };
    }

    const {
      itemsSnapshot,
      subtotal,
      discountTotal,
      taxTotal,
      shippingFee,
      grandTotal,
    } = this.calculateTotals(data.items || [], Number(data.discountTotal) || 0, Number(data.shippingFee) || 0);

    const now = new Date();
    const todayPersian = '۱۴۰۴/۰۱/۲۵';

    // Snapshot payment account information (immutable for PDF and history)
    let paymentSnapshot: PaymentSnapshot | undefined = data.paymentSnapshot;
    if (!paymentSnapshot && data.paymentAccountId) {
      const acc = paymentAccountService.getById(data.paymentAccountId);
      if (acc) {
        paymentSnapshot = {
          title: acc.title,
          type: acc.type,
          bankName: acc.bankName,
          accountHolderName: acc.accountHolderName,
          accountNumber: acc.accountNumber,
          cardNumber: acc.cardNumber,
          iban: acc.iban,
        };
      }
    }

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      documentType: 'invoice',
      number: data.number || this.generateNextInvoiceNumber('INV-'),
      customerId: data.customerId || customerSnapshot?.id || '',
      customer: customerSnapshot,
      issueDate: data.issueDate || todayPersian,
      dueDate: data.dueDate || '۱۴۰۴/۰۲/۲۵',
      currency: 'ریال',
      items: itemsSnapshot,
      subtotal,
      discountTotal,
      taxTotal,
      shippingFee,
      grandTotal,
      paidAmount: Math.max(0, Number(data.paidAmount) || 0),
      status: data.status || 'draft',
      paymentTerms: data.paymentTerms || 'واریز نقدی یا کارت به کارت',
      paymentAccountId: data.paymentAccountId,
      showPaymentInfo: data.showPaymentInfo ?? true,
      paymentSnapshot,
      paymentDetails: data.paymentDetails,
      notes: data.notes || '',
      terms: data.terms || 'کلیه اقلام این فاکتور طبق شرایط اعلام شده تحویل گردید.',
      template: data.template || 'vertical-classic',
      orientation: data.orientation || 'vertical',
      showStamp: data.showStamp ?? true,
      showSignature: data.showSignature ?? true,
      accentColor: data.accentColor || '#7261DF',
      timeline: [
        {
          id: `tl-${Date.now()}`,
          title: 'صدور پیش‌نویس فاکتور',
          description: 'فاکتور با موفقیت در سیستم ثبت گردید.',
          date: todayPersian,
          time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`,
          type: 'created',
        },
      ],
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    list.unshift(newInvoice);
    this.saveStore(list);

    // Sync customer stats
    this.syncCustomerStats(newInvoice.customerId);

    return newInvoice;
  }

  public update(id: string, updates: Partial<Invoice>): Invoice {
    const list = this.getStore();
    const index = list.findIndex((i) => i.id === id);
    if (index === -1) {
      throw new Error(`فاکتور با شناسه ${id} پیدا نشد.`);
    }

    const current = list[index];
    const prevCustomerId = current.customerId;

    // Recalculate totals if items, discount, or shipping changed
    let items = current.items;
    let subtotal = current.subtotal;
    let discountTotal = current.discountTotal;
    let taxTotal = current.taxTotal;
    let shippingFee = updates.shippingFee !== undefined ? Math.max(0, Number(updates.shippingFee) || 0) : current.shippingFee;
    let grandTotal = current.grandTotal;

    if (updates.items || updates.discountTotal !== undefined || updates.shippingFee !== undefined) {
      const sourceItems = updates.items || current.items;
      const currentItemsDisc = current.items.reduce((s, it) => s + (Number(it.discount) || 0), 0);
      const currentExtraDisc = Math.max(0, (current.discountTotal || 0) - currentItemsDisc);
      const extraDisc = updates.discountTotal !== undefined ? Number(updates.discountTotal) || 0 : currentExtraDisc;

      const calc = this.calculateTotals(sourceItems, extraDisc, shippingFee);
      items = calc.itemsSnapshot;
      subtotal = calc.subtotal;
      discountTotal = calc.discountTotal;
      taxTotal = calc.taxTotal;
      shippingFee = calc.shippingFee;
      grandTotal = calc.grandTotal;
    }

    // Payment snapshot preservation & update logic
    let paymentSnapshot = current.paymentSnapshot;
    if (updates.paymentSnapshot !== undefined) {
      paymentSnapshot = updates.paymentSnapshot;
    } else if (
      updates.paymentAccountId !== undefined &&
      updates.paymentAccountId !== current.paymentAccountId
    ) {
      if (updates.paymentAccountId) {
        const acc = paymentAccountService.getById(updates.paymentAccountId);
        if (acc) {
          paymentSnapshot = {
            title: acc.title,
            type: acc.type,
            bankName: acc.bankName,
            accountHolderName: acc.accountHolderName,
            accountNumber: acc.accountNumber,
            cardNumber: acc.cardNumber,
            iban: acc.iban,
          };
        }
      } else {
        paymentSnapshot = undefined;
      }
    }

    const updated: Invoice = {
      ...current,
      ...updates,
      items,
      subtotal,
      discountTotal,
      taxTotal,
      shippingFee,
      grandTotal,
      paymentSnapshot,
      id, // keep id intact
      updatedAt: new Date().toISOString(),
    };

    list[index] = updated;
    this.saveStore(list);

    this.syncCustomerStats(prevCustomerId);
    if (updated.customerId && updated.customerId !== prevCustomerId) {
      this.syncCustomerStats(updated.customerId);
    }

    return updated;
  }

  /**
   * For issued invoices: set to cancelled instead of deleting historical record
   */
  public cancelInvoice(id: string): Invoice {
    return this.update(id, {
      status: 'cancelled',
      timeline: [
        ...(this.getById(id)?.timeline || []),
        {
          id: `tl-${Date.now()}`,
          title: 'لغو فاکتور',
          description: 'این فاکتور توسط کاربر لغو شد.',
          date: '۱۴۰۴/۰۱/۲۵',
          time: '۱۲:۰۰',
          type: 'cancelled',
        },
      ],
    });
  }

  /**
   * For draft invoices or explicit deletion
   */
  public delete(id: string): boolean {
    const list = this.getStore();
    const target = list.find((i) => i.id === id);
    const filtered = list.filter((i) => i.id !== id);
    if (filtered.length === list.length) return false;
    this.saveStore(filtered);
    if (target?.customerId) {
      this.syncCustomerStats(target.customerId);
    }
    return true;
  }

  /**
   * Duplicate invoice creates a new document with new ID, new number, and new date
   */
  public duplicate(id: string): Invoice {
    const original = this.getById(id);
    if (!original) throw new Error('فاکتور مبدا یافت نشد');

    const nextNumber = this.generateNextInvoiceNumber('INV-');
    const today = '۱۴۰۴/۰۱/۲۵';

    return this.create({
      ...original,
      number: nextNumber,
      issueDate: today,
      status: 'draft',
      paidAmount: 0,
      notes: original.notes ? `${original.notes} (کپی شده از فاکتور ${original.number})` : '',
    });
  }

  public recordPayment(id: string, amount: number): Invoice {
    const inv = this.getById(id);
    if (!inv) throw new Error('فاکتور یافت نشد');
    const newPaid = (inv.paidAmount || 0) + amount;
    const isFull = newPaid >= inv.grandTotal;
    const newStatus: InvoiceStatus = isFull ? 'paid' : 'partial';

    return this.update(id, {
      paidAmount: newPaid,
      status: newStatus,
      timeline: [
        ...inv.timeline,
        {
          id: `tl-${Date.now()}`,
          title: isFull ? 'تسویه کامل فاکتور' : 'ثبت پرداخت علی‌الحساب',
          description: `مبلغ ${amount.toLocaleString('fa-IR')} ریال ثبت گردید.`,
          date: '۱۴۰۴/۰۱/۲۵',
          time: '۱۲:۳۰',
          type: 'paid',
        },
      ],
    });
  }
}

export const invoiceService = new InvoiceService();
