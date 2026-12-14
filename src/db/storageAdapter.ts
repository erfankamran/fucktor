/**
 * Storage Adapter for FactorPro
 * Provides a reliable data persistence layer separating the UI from low-level storage.
 * Designed with a repository pattern so it can be swapped with IndexedDB or a REST API backend.
 */

const STORAGE_PREFIX = 'factorpro_v2_';

class StorageAdapter {
  private memoryFallback: Map<string, string> = new Map();

  private getKey(collection: string): string {
    return `${STORAGE_PREFIX}${collection}`;
  }

  public getItem<T>(collection: string, defaultValue: T): T {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        const mem = this.memoryFallback.get(this.getKey(collection));
        return mem ? (JSON.parse(mem) as T) : defaultValue;
      }
      const raw = window.localStorage.getItem(this.getKey(collection));
      if (!raw) return defaultValue;
      return JSON.parse(raw) as T;
    } catch (err) {
      console.warn(`StorageAdapter: Failed to read collection "${collection}"`, err);
      const mem = this.memoryFallback.get(this.getKey(collection));
      return mem ? (JSON.parse(mem) as T) : defaultValue;
    }
  }

  public setItem<T>(collection: string, value: T): boolean {
    try {
      const serialized = JSON.stringify(value);
      this.memoryFallback.set(this.getKey(collection), serialized);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(this.getKey(collection), serialized);
      }
      return true;
    } catch (err) {
      console.error(`StorageAdapter: Failed to write collection "${collection}"`, err);
      return false;
    }
  }

  public removeItem(collection: string): boolean {
    try {
      this.memoryFallback.delete(this.getKey(collection));
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(this.getKey(collection));
      }
      return true;
    } catch (err) {
      console.error(`StorageAdapter: Failed to remove collection "${collection}"`, err);
      return false;
    }
  }

  public hasCollection(collection: string): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return this.memoryFallback.has(this.getKey(collection));
      }
      return window.localStorage.getItem(this.getKey(collection)) !== null;
    } catch {
      return false;
    }
  }

  public clearAll(): void {
    try {
      this.memoryFallback.clear();
      if (typeof window !== 'undefined' && window.localStorage) {
        const keysToRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const key = window.localStorage.key(i);
          if (key && key.startsWith(STORAGE_PREFIX)) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach((k) => window.localStorage.removeItem(k));
      }
    } catch (err) {
      console.error('StorageAdapter: Failed to clear storage', err);
    }
  }
}

export const storageAdapter = new StorageAdapter();
