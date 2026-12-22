import { CACHE_CONFIG } from '@/config';
import type { QueueItem, SiteData } from '@/types';

const STORE_CACHE = 'cache';
const STORE_QUEUE = 'writeQueue';
const STORE_IMAGES = 'imageCache';
const KEY_SITE_DATA = 'siteData';

interface CacheEntry<T> {
  key: string;
  value: T;
  updatedAt: number;
}

export interface CachedImageRecord {
  key: string;
  id: string;
  dataUrl: string;
  mimeType: string;
  filename: string;
  createdAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function isIndexedDBAvailable(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function openDB(): Promise<IDBDatabase> {
  if (!isIndexedDBAvailable()) {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(CACHE_CONFIG.dbName, CACHE_CONFIG.dbVersion);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_CACHE)) {
        db.createObjectStore(STORE_CACHE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_IMAGES)) {
        db.createObjectStore(STORE_IMAGES, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error('Failed to open IndexedDB'));
    };
  });

  return dbPromise;
}

function txPromise<T>(
  storeName: string,
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const request = executor(store);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('IndexedDB request failed'));
      })
  );
}

// ==================== SITE DATA CACHE ====================

export async function getCachedSiteData(): Promise<CacheEntry<SiteData> | null> {
  try {
    const entry = await txPromise<CacheEntry<SiteData> | undefined>(STORE_CACHE, 'readonly', (s) =>
      s.get(KEY_SITE_DATA)
    );
    return entry || null;
  } catch {
    return null;
  }
}

export async function setCachedSiteData(data: SiteData): Promise<void> {
  try {
    const entry: CacheEntry<SiteData> = {
      key: KEY_SITE_DATA,
      value: data,
      updatedAt: Date.now(),
    };
    await txPromise(STORE_CACHE, 'readwrite', (s) => s.put(entry));
  } catch {
    // Non-fatal if storage quota is full or unavailable
  }
}

export async function clearSiteDataCache(): Promise<void> {
  try {
    await txPromise(STORE_CACHE, 'readwrite', (s) => s.delete(KEY_SITE_DATA));
  } catch {
    // Non-fatal
  }
}

// ==================== TEMPORARY IMAGE CACHE (CLEARED AFTER DRIVE SYNC) ====================

export async function cacheTempImage(record: CachedImageRecord): Promise<void> {
  try {
    await txPromise(STORE_IMAGES, 'readwrite', (s) => s.put(record));
  } catch {
    // Non-fatal
  }
}

export async function getTempImage(key: string): Promise<CachedImageRecord | null> {
  try {
    const rec = await txPromise<CachedImageRecord | undefined>(STORE_IMAGES, 'readonly', (s) =>
      s.get(key)
    );
    return rec || null;
  } catch {
    return null;
  }
}

export async function removeTempImage(key: string): Promise<void> {
  try {
    await txPromise(STORE_IMAGES, 'readwrite', (s) => s.delete(key));
  } catch {
    // Non-fatal
  }
}

export async function countTempImages(): Promise<number> {
  try {
    return await txPromise<number>(STORE_IMAGES, 'readonly', (s) => s.count());
  } catch {
    return 0;
  }
}

export async function clearAllTempImages(): Promise<void> {
  try {
    await txPromise(STORE_IMAGES, 'readwrite', (s) => s.clear());
  } catch {
    // Non-fatal
  }
}

// ==================== PERSISTENT WRITE QUEUE ====================

export async function enqueueWrite(item: QueueItem): Promise<void> {
  try {
    await txPromise(STORE_QUEUE, 'readwrite', (s) => s.put(item));
  } catch {
    // Non-fatal
  }
}

export async function getQueuedWrites(): Promise<QueueItem[]> {
  try {
    const items = await txPromise<QueueItem[]>(STORE_QUEUE, 'readonly', (s) => s.getAll());
    return (items || []).sort((a, b) => a.createdAt - b.createdAt);
  } catch {
    return [];
  }
}

export async function updateQueuedWrite(item: QueueItem): Promise<void> {
  try {
    await txPromise(STORE_QUEUE, 'readwrite', (s) => s.put(item));
  } catch {
    // Non-fatal
  }
}

export async function removeQueuedWrite(id: string): Promise<void> {
  try {
    await txPromise(STORE_QUEUE, 'readwrite', (s) => s.delete(id));
  } catch {
    // Non-fatal
  }
}

export async function clearWriteQueue(): Promise<void> {
  try {
    await txPromise(STORE_QUEUE, 'readwrite', (s) => s.clear());
  } catch {
    // Non-fatal
  }
}
