import { PaymentAccount, PaymentAccountType } from '../types';
import { storageAdapter } from '../db/storageAdapter';
import { initialPaymentAccounts } from '../data/mockData';
import {
  normalizeCardNumber,
  normalizeIban,
  validateCardNumber,
  validateIban,
} from '../data/iranianBanks';

const COLLECTION = 'payment_accounts';

export interface PaymentAccountFilter {
  search?: string;
  type?: PaymentAccountType | 'all';
  status?: 'active' | 'inactive' | 'all';
}

export class PaymentAccountService {
  private getStore(): PaymentAccount[] {
    return storageAdapter.getItem<PaymentAccount[]>(COLLECTION, initialPaymentAccounts);
  }

  private saveStore(accounts: PaymentAccount[]): void {
    storageAdapter.setItem(COLLECTION, accounts);
  }

  public getAll(filter?: PaymentAccountFilter): PaymentAccount[] {
    let list = this.getStore();

    if (filter?.status && filter.status !== 'all') {
      const wantActive = filter.status === 'active';
      list = list.filter((a) => (a.isActive ?? true) === wantActive);
    }

    if (filter?.type && filter.type !== 'all') {
      list = list.filter((a) => a.type === filter.type);
    }

    if (filter?.search && filter.search.trim()) {
      const q = filter.search.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.bankName.toLowerCase().includes(q) ||
          (a.accountHolderName && a.accountHolderName.toLowerCase().includes(q)) ||
          (a.accountNumber && a.accountNumber.includes(q)) ||
          (a.cardNumber && a.cardNumber.includes(q)) ||
          (a.iban && a.iban.toLowerCase().includes(q))
      );
    }

    return list;
  }

  public getById(id: string): PaymentAccount | undefined {
    return this.getStore().find((a) => a.id === id);
  }

  public getDefault(): PaymentAccount | undefined {
    const list = this.getStore();
    return list.find((a) => a.isDefault && a.isActive) || list.find((a) => a.isDefault) || list[0];
  }

  public validate(
    data: Partial<PaymentAccount>,
    existingId?: string
  ): { isValid: boolean; error?: string } {
    if (!data.title || !data.title.trim()) {
      return { isValid: false, error: 'عنوان حساب یا کارت بانکی الزامی است.' };
    }

    if (!data.bankName || !data.bankName.trim()) {
      return { isValid: false, error: 'انتخاب یا ورود نام بانک الزامی است.' };
    }

    if (data.type === 'bank_card') {
      if (!data.cardNumber || !data.cardNumber.trim()) {
        return { isValid: false, error: 'شماره کارت بانکی برای این نوع الزامی است.' };
      }
      const cardVal = validateCardNumber(data.cardNumber);
      if (!cardVal.isValid) {
        return { isValid: false, error: cardVal.error };
      }
    }

    if (data.type === 'bank_account') {
      if (!data.accountHolderName || !data.accountHolderName.trim()) {
        return { isValid: false, error: 'نام صاحب حساب الزامی است.' };
      }
      if (data.iban && data.iban.trim()) {
        const ibanVal = validateIban(data.iban);
        if (!ibanVal.isValid) {
          return { isValid: false, error: ibanVal.error };
        }
      }
    }

    // Duplicate check for active card and active IBAN
    const all = this.getStore();
    const activeAccounts = all.filter((a) => a.id !== existingId && a.isActive);

    if (data.cardNumber && data.cardNumber.trim()) {
      const normCard = normalizeCardNumber(data.cardNumber);
      const duplicateCard = activeAccounts.find(
        (a) => a.cardNumber && normalizeCardNumber(a.cardNumber) === normCard
      );
      if (duplicateCard) {
        return {
          isValid: false,
          error: `این شماره کارت قبلاً در حساب فعال «${duplicateCard.title}» ثبت شده است.`,
        };
      }
    }

    if (data.iban && data.iban.trim()) {
      const normIban = normalizeIban(data.iban);
      const duplicateIban = activeAccounts.find(
        (a) => a.iban && normalizeIban(a.iban) === normIban
      );
      if (duplicateIban) {
        return {
          isValid: false,
          error: `این شماره شبا قبلاً در حساب فعال «${duplicateIban.title}» ثبت شده است.`,
        };
      }
    }

    return { isValid: true };
  }

  public create(
    data: Omit<PaymentAccount, 'id' | 'createdAt' | 'updatedAt'>
  ): { account?: PaymentAccount; error?: string } {
    const val = this.validate(data);
    if (!val.isValid) {
      return { error: val.error };
    }

    const all = this.getStore();
    const nowPersian = new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());

    const isFirst = all.length === 0;
    const shouldBeDefault = data.isDefault || isFirst;

    // If marked as default, clear default on all other accounts
    const updatedAll = all.map((acc) =>
      shouldBeDefault ? { ...acc, isDefault: false } : acc
    );

    const newAccount: PaymentAccount = {
      ...data,
      id: `acc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      cardNumber: data.cardNumber ? normalizeCardNumber(data.cardNumber) : undefined,
      iban: data.iban ? normalizeIban(data.iban) : undefined,
      isDefault: shouldBeDefault,
      isActive: data.isActive ?? true,
      createdAt: nowPersian,
      updatedAt: nowPersian,
    };

    updatedAll.unshift(newAccount);
    this.saveStore(updatedAll);

    return { account: newAccount };
  }

  public update(
    id: string,
    updates: Partial<PaymentAccount>
  ): { account?: PaymentAccount; error?: string } {
    const val = this.validate(updates, id);
    if (!val.isValid) {
      return { error: val.error };
    }

    const all = this.getStore();
    const index = all.findIndex((a) => a.id === id);
    if (index === -1) {
      return { error: 'حساب یا کارت بانکی یافت نشد.' };
    }

    const nowPersian = new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());

    let updatedList = all.map((item) => {
      if (updates.isDefault && item.id !== id) {
        return { ...item, isDefault: false };
      }
      return item;
    });

    const existing = updatedList[index];
    const updatedAccount: PaymentAccount = {
      ...existing,
      ...updates,
      cardNumber: updates.cardNumber !== undefined ? (updates.cardNumber ? normalizeCardNumber(updates.cardNumber) : undefined) : existing.cardNumber,
      iban: updates.iban !== undefined ? (updates.iban ? normalizeIban(updates.iban) : undefined) : existing.iban,
      updatedAt: nowPersian,
    };

    updatedList[index] = updatedAccount;
    this.saveStore(updatedList);

    return { account: updatedAccount };
  }

  public delete(id: string): { success: boolean; error?: string } {
    const all = this.getStore();
    const target = all.find((a) => a.id === id);
    if (!target) {
      return { success: false, error: 'حساب بانکی یافت نشد.' };
    }

    const remaining = all.filter((a) => a.id !== id);

    // If the deleted account was default and we have remaining accounts, set the first one as default
    if (target.isDefault && remaining.length > 0) {
      remaining[0].isDefault = true;
    }

    this.saveStore(remaining);
    return { success: true };
  }

  public toggleStatus(id: string): { account?: PaymentAccount; error?: string } {
    const all = this.getStore();
    const index = all.findIndex((a) => a.id === id);
    if (index === -1) {
      return { error: 'حساب یافت نشد.' };
    }

    const target = all[index];
    const nextActive = !target.isActive;

    // If deactivating a default account, transfer default to another active account if available
    let updatedList = [...all];
    if (!nextActive && target.isDefault) {
      const nextDefault = updatedList.find((a) => a.id !== id && a.isActive);
      if (nextDefault) {
        nextDefault.isDefault = true;
      }
      target.isDefault = false;
    }

    target.isActive = nextActive;
    this.saveStore(updatedList);
    return { account: target };
  }

  public setDefault(id: string): { account?: PaymentAccount; error?: string } {
    const all = this.getStore();
    const target = all.find((a) => a.id === id);
    if (!target) {
      return { error: 'حساب مورد نظر یافت نشد.' };
    }

    if (!target.isActive) {
      return { error: 'حساب غیرفعال نمی‌تواند به عنوان پیش‌فرض تنظیم شود.' };
    }

    const updated = all.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));

    this.saveStore(updated);
    return { account: { ...target, isDefault: true } };
  }
}

export const paymentAccountService = new PaymentAccountService();
