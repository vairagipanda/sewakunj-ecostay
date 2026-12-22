import { API_CONFIG, CACHE_CONFIG, SITE_CONFIG } from '@/config';
import type {
  ApiResponse,
  AvailabilityMap,
  Contact,
  GalleryItem,
  QueueAction,
  QueueItem,
  Room,
  Settings,
  SiteData,
  SyncStatus,
  Testimonial,
} from '@/types';
import {
  cacheTempImage,
  countTempImages,
  enqueueWrite,
  getCachedSiteData,
  getQueuedWrites,
  getTempImage,
  removeQueuedWrite,
  removeTempImage,
  setCachedSiteData,
  updateQueuedWrite,
} from './idb';

// ==================== SYNC STATUS LISTENERS ====================

type StatusListener = (status: SyncStatus) => void;
const listeners = new Set<StatusListener>();

let isFlushing = false;
let lastSyncedAt: number | null = null;
let lastError: string | null = null;
let backendMode: 'drive-json' | 'sheets-legacy' = 'sheets-legacy';
let autoFlushInitialized = false;

export function subscribeSyncStatus(listener: StatusListener): () => void {
  listeners.add(listener);
  void emitSyncStatus();
  return () => {
    listeners.delete(listener);
  };
}

async function emitSyncStatus(): Promise<void> {
  const [queue, cachedImagesCount] = await Promise.all([getQueuedWrites(), countTempImages()]);
  const snapshot: SyncStatus = {
    pendingCount: queue.length,
    cachedImagesCount,
    syncing: isFlushing,
    lastSyncedAt,
    lastError,
    backendMode,
  };
  listeners.forEach((fn) => fn(snapshot));
}

export function initQueueAutoSync(): void {
  if (autoFlushInitialized || typeof window === 'undefined') return;
  autoFlushInitialized = true;

  window.addEventListener('online', () => {
    void flushQueue();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void flushQueue();
    }
  });

  // Attempt flushing any leftover items from a previous session
  window.setTimeout(() => {
    void flushQueue();
  }, 1500);
}

// ==================== BASE API FUNCTIONS ====================
// IMPORTANT: Apps Script Web Apps do NOT handle OPTIONS CORS preflights.
// Sending POST with Content-Type: text/plain;charset=utf-8 carries the exact
// same JSON body as a "simple request" so browsers on Netlify succeed cleanly.

async function callApi<T>(action: string, data?: Record<string, unknown>): Promise<ApiResponse<T>> {
  try {
    const url = data ? API_CONFIG.SCRIPT_URL : `${API_CONFIG.SCRIPT_URL}?action=${encodeURIComponent(action)}`;

    const options: RequestInit = data
      ? {
          method: 'POST',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify({
            action,
            driveFolderName: API_CONFIG.DRIVE_FOLDER_NAME,
            driveOwnerEmail: API_CONFIG.DRIVE_OWNER_EMAIL,
            ...data,
          }),
          redirect: 'follow',
        }
      : {
          method: 'GET',
          redirect: 'follow',
        };

    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const text = await response.text();
    const result = JSON.parse(text);

    if (result && typeof result === 'object' && result.storage?.mode === 'drive-json') {
      backendMode = 'drive-json';
    }

    if (result && typeof result === 'object' && result.success === false) {
      return {
        success: false,
        error: result.message || result.error || 'Request failed',
      };
    }

    return {
      success: true,
      message: result?.message,
      data: result as T,
    };
  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
}

function makeQueueId(): string {
  return `q_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// ==================== QUEUE-FIRST MUTATIONS (INDEXEDDB -> DRIVE JSON) ====================

export async function queueMutation(
  action: QueueAction,
  payload: Record<string, unknown>,
  options?: { cacheImageKey?: string }
): Promise<ApiResponse> {
  const item: QueueItem = {
    id: makeQueueId(),
    action,
    payload,
    createdAt: Date.now(),
    retries: 0,
    status: 'pending',
    cacheImageKey: options?.cacheImageKey,
  };

  await enqueueWrite(item);
  await emitSyncStatus();

  // Trigger async background sync immediately without blocking UI
  void flushQueue();

  return {
    success: true,
    queued: true,
    message: 'Saved locally & queued to sync with Google Drive database.',
  };
}

export async function flushQueue(): Promise<{ synced: number; remaining: number; error: string | null }> {
  if (isFlushing) {
    const queue = await getQueuedWrites();
    return { synced: 0, remaining: queue.length, error: lastError };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const queue = await getQueuedWrites();
    return { synced: 0, remaining: queue.length, error: 'Offline — will sync when connected.' };
  }

  const queue = await getQueuedWrites();
  if (queue.length === 0) {
    return { synced: 0, remaining: 0, error: null };
  }

  isFlushing = true;
  lastError = null;
  await emitSyncStatus();

  let synced = 0;

  try {
    // Hydrate any temporary cached image payloads before pushing
    const preparedItems: QueueItem[] = [];
    for (const item of queue) {
      let hydratedPayload = { ...item.payload };
      if (item.cacheImageKey) {
        const cachedImg = await getTempImage(item.cacheImageKey);
        if (cachedImg?.dataUrl) {
          hydratedPayload = {
            ...hydratedPayload,
            dataUrl: cachedImg.dataUrl,
            image: hydratedPayload.image || cachedImg.dataUrl,
            mimeType: cachedImg.mimeType,
            filename: cachedImg.filename,
          };
        }
      }
      preparedItems.push({ ...item, payload: hydratedPayload });
    }

    // Attempt batch sync first if upgraded Apps Script v4 Drive JSON endpoint is active
    if (preparedItems.length > 1) {
      const batchRes = await callApi<{ processedIds?: string[] }>('syncQueue', {
        items: preparedItems.map((q) => ({
          id: q.id,
          action: q.action,
          payload: q.payload,
        })),
      });

      if (batchRes.success && Array.isArray(batchRes.data?.processedIds)) {
        backendMode = 'drive-json';
        const doneSet = new Set(batchRes.data.processedIds);
        for (const item of preparedItems) {
          if (doneSet.has(item.id)) {
            await removeQueuedWrite(item.id);
            if (item.cacheImageKey) {
              await removeTempImage(item.cacheImageKey);
            }
            synced++;
          }
        }
        lastSyncedAt = Date.now();
        const leftover = await getQueuedWrites();
        return { synced, remaining: leftover.length, error: null };
      }
    }

    // Sequential fallback (works with BOTH legacy Sheets script and v4 Drive JSON script)
    for (const item of preparedItems) {
      await updateQueuedWrite({ ...item, status: 'syncing' });
      const res = await callApi(item.action, item.payload);

      if (res.success) {
        // Confirmed in database (Drive JSON / Sheet) — remove from queue AND temp image cache!
        await removeQueuedWrite(item.id);
        if (item.cacheImageKey) {
          await removeTempImage(item.cacheImageKey);
        }
        synced++;
        lastSyncedAt = Date.now();
      } else {
        const nextRetries = item.retries + 1;
        lastError = res.error || 'Sync failed';
        await updateQueuedWrite({
          ...item,
          status: nextRetries >= CACHE_CONFIG.maxRetries ? 'failed' : 'pending',
          retries: nextRetries,
          lastError,
        });
        // Stop draining on hard failure so FIFO order is preserved
        break;
      }
    }
  } finally {
    isFlushing = false;
    await emitSyncStatus();
  }

  const remainingQueue = await getQueuedWrites();
  return { synced, remaining: remainingQueue.length, error: lastError };
}

// ==================== IMAGE CACHE + QUEUE FOR DRIVE JSON ====================

export async function cacheAndQueueImage(data: {
  id: string;
  entityType: 'room' | 'gallery' | 'testimonial' | 'settings';
  entityId: string;
  dataUrl: string;
  filename: string;
  mimeType: string;
}): Promise<{ cacheImageKey: string }> {
  const cacheImageKey = `img:${data.id}`;

  await cacheTempImage({
    key: cacheImageKey,
    id: data.id,
    dataUrl: data.dataUrl,
    mimeType: data.mimeType,
    filename: data.filename,
    createdAt: Date.now(),
  });

  await queueMutation(
    'saveImage',
    {
      id: data.id,
      entityType: data.entityType,
      entityId: data.entityId,
      filename: data.filename,
      mimeType: data.mimeType,
      dataUrl: data.dataUrl,
    },
    { cacheImageKey }
  );

  return { cacheImageKey };
}

// ==================== DEFAULT FALLBACK SETTINGS ====================

export function getDefaultSettings(): Settings {
  return {
    siteName: SITE_CONFIG.siteName,
    tagline: SITE_CONFIG.tagline,
    about:
      'Nestled in the serene hills of Charkhole, Sewakunj Eco Stay offers a mindful mountain retreat for families and travelers to unplug, reconnect, and recharge in nature.',
    address: SITE_CONFIG.address,
    email: SITE_CONFIG.contactEmail,
    phones: SITE_CONFIG.contactPhones,
    logo: SITE_CONFIG.defaultLogo,
    driveFolderName: API_CONFIG.DRIVE_FOLDER_NAME,
    driveOwnerEmail: API_CONFIG.DRIVE_OWNER_EMAIL,
  };
}

// ==================== PUBLIC DATA FETCHING (WITH INDEXEDDB CACHE) ====================

export async function getAllData(options?: { forceNetwork?: boolean }): Promise<ApiResponse<SiteData>> {
  if (!options?.forceNetwork) {
    const cached = await getCachedSiteData();
    if (cached) {
      return {
        success: true,
        data: cached.value,
      };
    }
  }

  const res = await callApi<SiteData>('getData');
  if (res.success && res.data) {
    const normalized: SiteData = {
      rooms: res.data.rooms || [],
      gallery: res.data.gallery || [],
      testimonials: res.data.testimonials || [],
      settings: res.data.settings || getDefaultSettings(),
      availability: res.data.availability || {},
      contacts: res.data.contacts || [],
      storage: res.data.storage,
    };
    await setCachedSiteData(normalized);
    return { success: true, data: normalized };
  }

  // Fallback to stale cache if network failed
  const stale = await getCachedSiteData();
  if (stale) {
    return { success: true, data: stale.value };
  }

  return res;
}

export async function getRooms(): Promise<ApiResponse<Room[]>> {
  return callApi<Room[]>('getRooms');
}

export async function getGallery(): Promise<ApiResponse<GalleryItem[]>> {
  return callApi<GalleryItem[]>('getGallery');
}

export async function getTestimonials(): Promise<ApiResponse<Testimonial[]>> {
  return callApi<Testimonial[]>('getTestimonials');
}

export async function getSettings(): Promise<ApiResponse<Settings>> {
  return callApi<Settings>('getSettings');
}

export async function getAvailability(): Promise<ApiResponse<AvailabilityMap>> {
  return callApi<AvailabilityMap>('getAvailability');
}

// ==================== CONTACT FORM (QUEUED IN INDEXEDDB) ====================

export async function submitContact(contactData: Contact): Promise<ApiResponse> {
  const enriched: Contact = {
    ...contactData,
    id: contactData.id || `inq_${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  return queueMutation('submitContact', enriched as unknown as Record<string, unknown>);
}

// ==================== ADMIN AUTHENTICATION ====================

export async function adminLogin(password: string): Promise<ApiResponse<{ token: string }>> {
  const res = await callApi<{ token: string }>('login', { password });
  if (res.success && res.data?.token) {
    return res;
  }
  return res;
}

// ==================== ADMIN CRUD (OPTIMISTIC CACHE + INDEXEDDB QUEUE) ====================

export async function saveRoom(room: Partial<Room>, cacheImageKey?: string): Promise<ApiResponse<{ id: string }>> {
  const id = room.id || `room_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const payload = { ...room, id };
  const res = await queueMutation('saveRoom', payload as unknown as Record<string, unknown>, {
    cacheImageKey,
  });
  return { ...res, data: { id } };
}

export async function deleteRoom(id: string): Promise<ApiResponse> {
  return queueMutation('deleteRoom', { id });
}

export async function saveGalleryItem(
  item: Partial<GalleryItem>,
  cacheImageKey?: string
): Promise<ApiResponse<{ id: string }>> {
  const id = item.id || `gal_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const payload = { ...item, id };
  const res = await queueMutation('saveGallery', payload as unknown as Record<string, unknown>, {
    cacheImageKey,
  });
  return { ...res, data: { id } };
}

export async function deleteGalleryItem(id: string): Promise<ApiResponse> {
  return queueMutation('deleteGallery', { id });
}

export async function saveTestimonial(
  testimonial: Partial<Testimonial>,
  cacheImageKey?: string
): Promise<ApiResponse<{ id: string }>> {
  const id = testimonial.id || `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const payload = { ...testimonial, id };
  const res = await queueMutation('saveTestimonial', payload as unknown as Record<string, unknown>, {
    cacheImageKey,
  });
  return { ...res, data: { id } };
}

export async function deleteTestimonial(id: string): Promise<ApiResponse> {
  return queueMutation('deleteTestimonial', { id });
}

export async function saveSettings(settings: Settings): Promise<ApiResponse> {
  return queueMutation('saveSettings', { settings });
}

export async function saveAvailability(availability: AvailabilityMap): Promise<ApiResponse> {
  return queueMutation('saveAvailability', { availability });
}
