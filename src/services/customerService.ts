import { Customer, CustomerType } from '../types';
import { storageAdapter } from '../db/storageAdapter';
import { initialCustomers } from '../data/mockData';

const COLLECTION = 'customers';

export interface CustomerFilter {
  search?: string;
  type?: CustomerType | 'all';
  status?: 'active' | 'inactive' | 'all';
}

export class CustomerService {
  private getStore(): Customer[] {
    const defaultData = initialCustomers.map((c) => ({
      ...c,
      isActive: c.isActive !== undefined ? c.isActive : true,
    }));
    return storageAdapter.getItem<Customer[]>(COLLECTION, defaultData);
  }

  private saveStore(customers: Customer[]): void {
    storageAdapter.setItem(COLLECTION, customers);
  }

  public getAll(filter?: CustomerFilter): Customer[] {
    let list = this.getStore();

    if (filter?.status && filter.status !== 'all') {
      const wantActive = filter.status === 'active';
      list = list.filter((c) => (c.isActive ?? true) === wantActive);
    }

    if (filter?.type && filter.type !== 'all') {
      list = list.filter((c) => c.type === filter.type);
    }

    if (filter?.search && filter.search.trim()) {
      const q = filter.search.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.companyName && c.companyName.toLowerCase().includes(q)) ||
          c.phone.includes(q) ||
          (c.economicCode && c.economicCode.includes(q)) ||
          (c.nationalId && c.nationalId.includes(q))
      );
    }

    return list;
  }

  public getById(id: string): Customer | undefined {
    return this.getStore().find((c) => c.id === id);
  }

  public validate(data: Partial<Customer>): { isValid: boolean; error?: string } {
    if (!data.name || !data.name.trim()) {
      return { isValid: false, error: 'نام مشتری یا طرف حساب الزامی است.' };
    }
    if (!data.phone || !data.phone.trim()) {
      return { isValid: false, error: 'شماره تماس مشتری الزامی است.' };
    }
    return { isValid: true };
  }

  public create(data: Omit<Customer, 'id' | 'createdAt'>): Customer {
    const list = this.getStore();
    const newCustomer: Customer = {
      ...data,
      id: `cust-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString().split('T')[0],
      totalSpent: 0,
      invoicesCount: 0,
      isActive: data.isActive !== undefined ? data.isActive : true,
    };
    list.unshift(newCustomer);
    this.saveStore(list);
    return newCustomer;
  }

  public update(id: string, updates: Partial<Customer>): Customer {
    const list = this.getStore();
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`مشتری با شناسه ${id} یافت نشد.`);
    }

    const updated: Customer = {
      ...list[index],
      ...updates,
      id, // ensure ID is preserved
    };

    list[index] = updated;
    this.saveStore(list);
    return updated;
  }

  public toggleStatus(id: string): Customer {
    const list = this.getStore();
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('مشتری یافت نشد');
    const current = list[index];
    const newStatus = !(current.isActive ?? true);
    list[index] = { ...current, isActive: newStatus };
    this.saveStore(list);
    return list[index];
  }

  public delete(id: string): boolean {
    const list = this.getStore();
    const filtered = list.filter((c) => c.id !== id);
    if (filtered.length === list.length) return false;
    this.saveStore(filtered);
    return true;
  }

  public updateStats(id: string, additionalSpent: number): void {
    const list = this.getStore();
    const index = list.findIndex((c) => c.id === id);
    if (index !== -1) {
      list[index].totalSpent = (list[index].totalSpent || 0) + additionalSpent;
      list[index].invoicesCount = (list[index].invoicesCount || 0) + 1;
      this.saveStore(list);
    }
  }

  public recalculateStats(id: string, totalSpent: number, invoicesCount: number): void {
    const list = this.getStore();
    const index = list.findIndex((c) => c.id === id);
    if (index !== -1) {
      list[index].totalSpent = Math.max(0, totalSpent);
      list[index].invoicesCount = Math.max(0, invoicesCount);
      this.saveStore(list);
    }
  }
}

export const customerService = new CustomerService();
