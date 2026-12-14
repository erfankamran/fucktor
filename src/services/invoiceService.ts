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

    // Snapshot Items with strict calculation
    const itemsSnapshot: InvoiceItem[] = (data.items || []).map((item, idx) => {
      const qty = Number(item.quantity) || 1;
      const price = Number(item.unitPrice) || 0;
      const disc = Math.min(qty * price, Number(item.discount) || 0);
      const afterDisc = qty * price - disc;
      const taxRate = item.taxRate !== undefined ? Number(item.taxRate) : 10;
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
        taxRate: taxRate,
        total: total,
      };
    });

    const subtotal = itemsSnapshot.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
    const discountTotal = itemsSnapshot.reduce((sum, it) => sum + (it.discount || 0), 0) + (Number(data.discountTotal) || 0);
    const taxTotal = itemsSnapshot.reduce((sum, it) => {
      const base = it.quantity * it.unitPrice - (it.discount || 0);
      return sum + Math.round((base * (it.taxRate || 0)) / 100);
    }, 0);
    const shippingFee = Number(data.shippingFee) || 0;
    const grandTotal = Math.max(0, subtotal - discountTotal + taxTotal + shippingFee);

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
      paidAmount: Number(data.paidAmount) || 0,
      status: data.status || 'draft',
      paymentTerms: data.paymentTerms || 'واریز نقدی یا کارت به کارت',
      paymentAccountId: data.paymentAccountId,
      showPaymentInfo: data.showPaymentInfo ?? true,
      paymentSnapshot,
      paymentDetails: data.paymentDetails,
      notes: data.notes || '',
      terms: data.terms || 'کلیه اقلام این فاکتور طبق شرایط اعلام شده تحویل گردید.',
      template: data.template || 'vertical-modern',
      orientation: data.orientation || 'vertical',
      showStamp: data.showStamp ?? true,
      showSignature: data.showSignature ?? true,
      accentColor: data.accentColor || '#2563EB',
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

    // Update customer stats
    if (newInvoice.customerId && newInvoice.status !== 'cancelled') {
      customerService.updateStats(newInvoice.customerId, grandTotal);
    }

    return newInvoice;
  }

  public update(id: string, updates: Partial<Invoice>): Invoice {
    const list = this.getStore();
    const index = list.findIndex((i) => i.id === id);
    if (index === -1) {
      throw new Error(`فاکتور با شناسه ${id} پیدا نشد.`);
    }

    const current = list[index];

    // Recalculate totals if items changed
    let items = current.items;
    let subtotal = current.subtotal;
    let discountTotal = updates.discountTotal !== undefined ? Number(updates.discountTotal) : current.discountTotal;
    let taxTotal = current.taxTotal;
    let shippingFee = updates.shippingFee !== undefined ? Number(updates.shippingFee) : current.shippingFee;
    let grandTotal = current.grandTotal;

    if (updates.items) {
      items = updates.items.map((it) => {
        const qty = Number(it.quantity) || 1;
        const price = Number(it.unitPrice) || 0;
        const disc = Math.min(qty * price, Number(it.discount) || 0);
        const afterDisc = qty * price - disc;
        const taxRate = it.taxRate !== undefined ? Number(it.taxRate) : 10;
        const tax = Math.round((afterDisc * taxRate) / 100);
        return {
          ...it,
          quantity: qty,
          unitPrice: price,
          discount: disc,
          taxRate: taxRate,
          total: afterDisc + tax,
        };
      });

      subtotal = items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
      const itemsDisc = items.reduce((s, it) => s + (it.discount || 0), 0);
      discountTotal = itemsDisc + (Number(updates.discountTotal) || 0);
      taxTotal = items.reduce((s, it) => {
        const base = it.quantity * it.unitPrice - (it.discount || 0);
        return s + Math.round((base * (it.taxRate || 0)) / 100);
      }, 0);
      grandTotal = Math.max(0, subtotal - discountTotal + taxTotal + shippingFee);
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
    const filtered = list.filter((i) => i.id !== id);
    if (filtered.length === list.length) return false;
    this.saveStore(filtered);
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
