import { Product, ProductType } from '../types';
import { storageAdapter } from '../db/storageAdapter';
import { initialProducts } from '../data/mockData';

const COLLECTION = 'products';

export interface ProductFilter {
  search?: string;
  type?: ProductType | 'all';
  status?: 'active' | 'inactive' | 'all';
  category?: string;
}

export class ProductService {
  private getStore(): Product[] {
    return storageAdapter.getItem<Product[]>(COLLECTION, initialProducts);
  }

  private saveStore(products: Product[]): void {
    storageAdapter.setItem(COLLECTION, products);
  }

  public getAll(filter?: ProductFilter): Product[] {
    let list = this.getStore();

    if (filter?.status && filter.status !== 'all') {
      const wantActive = filter.status === 'active';
      list = list.filter((p) => (p.isActive ?? true) === wantActive);
    }

    if (filter?.type && filter.type !== 'all') {
      list = list.filter((p) => p.type === filter.type);
    }

    if (filter?.category && filter.category !== 'all') {
      list = list.filter((p) => p.category === filter.category);
    }

    if (filter?.search && filter.search.trim()) {
      const q = filter.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    return list;
  }

  public getProducts(filter?: Omit<ProductFilter, 'type'>): Product[] {
    return this.getAll({ ...filter, type: 'product' });
  }

  public getServices(filter?: Omit<ProductFilter, 'type'>): Product[] {
    return this.getAll({ ...filter, type: 'service' });
  }

  public getById(id: string): Product | undefined {
    return this.getStore().find((p) => p.id === id);
  }

  public validate(data: Partial<Product>): { isValid: boolean; error?: string } {
    if (!data.name || !data.name.trim()) {
      return { isValid: false, error: 'نام کالا یا خدمت الزامی است.' };
    }
    if (data.unitPrice === undefined || data.unitPrice < 0) {
      return { isValid: false, error: 'قیمت معتبر باید وارد شود.' };
    }
    return { isValid: true };
  }

  public create(data: Partial<Product>): Product {
    const list = this.getStore();
    const isService = data.type === 'service';
    const prefix = isService ? 'SRV' : 'PRD';
    const randomSku = `${prefix}-${Math.floor(100 + Math.random() * 900)}`;

    const newProduct: Product = {
      id: `prod-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: data.name || '',
      type: data.type || 'product',
      sku: data.sku?.trim() || randomSku,
      description: data.description || '',
      unit: data.unit || (isService ? 'ساعت' : 'عدد'),
      unitPrice: Number(data.unitPrice) || 0,
      taxRate: data.taxRate !== undefined ? Number(data.taxRate) : 10,
      isActive: data.isActive !== undefined ? data.isActive : true,
      category: data.category || (isService ? 'خدمات تخصصی' : 'عمومی'),
      stock: isService ? undefined : data.stock ?? 10,
    };

    list.unshift(newProduct);
    this.saveStore(list);
    return newProduct;
  }

  public update(id: string, updates: Partial<Product>): Product {
    const list = this.getStore();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error(`کالا یا خدمت با شناسه ${id} یافت نشد.`);
    }

    const updated: Product = {
      ...list[index],
      ...updates,
      id,
    };

    list[index] = updated;
    this.saveStore(list);
    return updated;
  }

  public toggleStatus(id: string): Product {
    const list = this.getStore();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('مورد یافت نشد');
    const current = list[index];
    const newStatus = !(current.isActive ?? true);
    list[index] = { ...current, isActive: newStatus };
    this.saveStore(list);
    return list[index];
  }

  public delete(id: string): boolean {
    const list = this.getStore();
    const filtered = list.filter((p) => p.id !== id);
    if (filtered.length === list.length) return false;
    this.saveStore(filtered);
    return true;
  }
}

export const productService = new ProductService();
