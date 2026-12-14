import { Quotation, QuotationStatus, Invoice, InvoiceItem, PaymentSnapshot } from '../types';
import { storageAdapter } from '../db/storageAdapter';
import { initialQuotations } from '../data/mockData';
import { invoiceService } from './invoiceService';
import { paymentAccountService } from './paymentAccountService';

const COLLECTION = 'quotations';

export interface QuotationFilter {
  search?: string;
  status?: QuotationStatus | 'all';
  customerId?: string;
}

export class QuotationService {
  private getStore(): Quotation[] {
    return storageAdapter.getItem<Quotation[]>(COLLECTION, initialQuotations);
  }

  private saveStore(quotations: Quotation[]): void {
    storageAdapter.setItem(COLLECTION, quotations);
  }

  public generateNextQuotationNumber(prefix = 'PRE-'): string {
    const list = this.getStore();
    let maxNumber = 1000;

    for (const q of list) {
      if (q.number && q.number.includes('-')) {
        const numPart = parseInt(q.number.split('-')[1], 10);
        if (!isNaN(numPart) && numPart > maxNumber) {
          maxNumber = numPart;
        }
      }
    }

    return `${prefix}${maxNumber + 1}`;
  }

  public getAll(filter?: QuotationFilter): Quotation[] {
    let list = this.getStore();

    if (filter?.status && filter.status !== 'all') {
      list = list.filter((q) => q.status === filter.status);
    }

    if (filter?.customerId) {
      list = list.filter((q) => q.customerId === filter.customerId);
    }

    if (filter?.search && filter.search.trim()) {
      const q = filter.search.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.number.toLowerCase().includes(q) ||
          (item.customer?.name && item.customer.name.toLowerCase().includes(q)) ||
          (item.notes && item.notes.toLowerCase().includes(q))
      );
    }

    return list;
  }

  public getById(id: string): Quotation | undefined {
    return this.getStore().find((q) => q.id === id);
  }

  public create(data: Partial<Quotation>): Quotation {
    const list = this.getStore();

    const items: InvoiceItem[] = (data.items || []).map((item, idx) => {
      const qty = Number(item.quantity) || 1;
      const price = Number(item.unitPrice) || 0;
      const disc = Math.min(qty * price, Number(item.discount) || 0);
      const afterDisc = qty * price - disc;
      const taxRate = item.taxRate !== undefined ? Number(item.taxRate) : 10;
      const tax = Math.round((afterDisc * taxRate) / 100);
      return {
        id: item.id || `qit-${Date.now()}-${idx}`,
        productId: item.productId,
        title: item.title,
        description: item.description || '',
        quantity: qty,
        unit: item.unit || 'عدد',
        unitPrice: price,
        discount: disc,
        discountType: item.discountType || 'fixed',
        taxRate,
        total: afterDisc + tax,
      };
    });

    const subtotal = items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
    const discountTotal = items.reduce((s, it) => s + (it.discount || 0), 0) + (Number(data.discountTotal) || 0);
    const taxTotal = items.reduce((s, it) => {
      const base = it.quantity * it.unitPrice - (it.discount || 0);
      return s + Math.round((base * (it.taxRate || 0)) / 100);
    }, 0);
    const grandTotal = Math.max(0, subtotal - discountTotal + taxTotal);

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

    const newQuotation: Quotation = {
      id: `quo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      number: data.number || this.generateNextQuotationNumber('PRE-'),
      customerId: data.customerId || data.customer?.id || '',
      customer: data.customer ? { ...data.customer } : undefined,
      issueDate: data.issueDate || '۱۴۰۴/۰۱/۲۵',
      validUntil: data.validUntil || '۱۴۰۴/۰۲/۱۵',
      currency: 'ریال',
      items,
      subtotal,
      discountTotal,
      taxTotal,
      grandTotal,
      status: data.status || 'draft',
      paymentAccountId: data.paymentAccountId,
      showPaymentInfo: data.showPaymentInfo ?? true,
      paymentSnapshot,
      template: data.template || 'vertical-modern',
      orientation: data.orientation || 'vertical',
      showStamp: data.showStamp ?? true,
      showSignature: data.showSignature ?? true,
      notes: data.notes || 'این پیش‌فاکتور تا تاریخ قید شده معتبر است.',
      terms: data.terms || '',
      createdAt: new Date().toISOString(),
    };

    list.unshift(newQuotation);
    this.saveStore(list);
    return newQuotation;
  }

  public update(id: string, updates: Partial<Quotation>): Quotation {
    const list = this.getStore();
    const index = list.findIndex((q) => q.id === id);
    if (index === -1) throw new Error(`پیش‌فاکتور با شناسه ${id} یافت نشد.`);

    const current = list[index];

    let items = current.items;
    let subtotal = current.subtotal;
    let discountTotal =
      updates.discountTotal !== undefined ? Number(updates.discountTotal) : current.discountTotal;
    let taxTotal = current.taxTotal;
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
          taxRate,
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
      grandTotal = Math.max(0, subtotal - discountTotal + taxTotal);
    } else if (updates.subtotal !== undefined || updates.taxTotal !== undefined || updates.grandTotal !== undefined) {
      subtotal = updates.subtotal ?? current.subtotal;
      taxTotal = updates.taxTotal ?? current.taxTotal;
      grandTotal = updates.grandTotal ?? current.grandTotal;
    }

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

    const updated: Quotation = {
      ...current,
      ...updates,
      items,
      subtotal,
      discountTotal,
      taxTotal,
      grandTotal,
      paymentSnapshot,
      id,
    };

    list[index] = updated;
    this.saveStore(list);
    return updated;
  }

  public delete(id: string): boolean {
    const list = this.getStore();
    const filtered = list.filter((q) => q.id !== id);
    if (filtered.length === list.length) return false;
    this.saveStore(filtered);
    return true;
  }

  /**
   * Converts a quotation to a real Invoice.
   * Creates a genuine Invoice record with items snapshot, and marks the quotation as accepted.
   */
  public convertToInvoice(quotationId: string): Invoice {
    const quo = this.getById(quotationId);
    if (!quo) throw new Error('پیش‌فاکتور یافت نشد');

    const createdInvoice = invoiceService.create({
      customerId: quo.customerId,
      customer: quo.customer,
      items: quo.items,
      subtotal: quo.subtotal,
      discountTotal: quo.discountTotal,
      taxTotal: quo.taxTotal,
      grandTotal: quo.grandTotal,
      status: 'draft',
      notes: `تبدیل شده از پیش‌فاکتور شماره ${quo.number}. ${quo.notes || ''}`,
      template: quo.template || 'vertical-modern',
      orientation: quo.orientation || 'vertical',
      showStamp: quo.showStamp,
      showSignature: quo.showSignature,
    });

    // Mark quotation as accepted and store convertedToInvoiceId
    this.update(quotationId, {
      status: 'accepted',
      convertedToInvoiceId: createdInvoice.id,
    });

    return createdInvoice;
  }
}

export const quotationService = new QuotationService();
