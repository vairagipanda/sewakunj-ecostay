import { create } from 'zustand';
import type {
  AdminState,
  AvailabilityMap,
  Contact,
  GalleryItem,
  Room,
  Settings,
  SyncStatus,
  Testimonial,
} from '@/types';
import * as api from '@/services/api';
import { clearAllTempImages, clearSiteDataCache, getCachedSiteData, setCachedSiteData } from '@/services/idb';

// ==================== SITE DATA STORE (STALE-WHILE-REVALIDATE + INDEXEDDB) ====================

interface SiteStore {
  rooms: Room[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  settings: Settings;
  availability: AvailabilityMap;
  contacts: Contact[];
  isLoading: boolean;
  hasHydrated: boolean;
  error: string | null;
  syncStatus: SyncStatus;

  fetchAllData: (forceNetwork?: boolean) => Promise<void>;
  hydrateFromCache: () => Promise<void>;
  upsertRoomLocal: (room: Room) => Promise<void>;
  removeRoomLocal: (id: string) => Promise<void>;
  upsertGalleryLocal: (item: GalleryItem) => Promise<void>;
  removeGalleryLocal: (id: string) => Promise<void>;
  upsertTestimonialLocal: (item: Testimonial) => Promise<void>;
  removeTestimonialLocal: (id: string) => Promise<void>;
  updateSettingsLocal: (settings: Settings) => Promise<void>;
  updateAvailabilityLocal: (availability: AvailabilityMap) => Promise<void>;
  addContactLocal: (contact: Contact) => Promise<void>;
  triggerSyncNow: () => Promise<{ synced: number; remaining: number; error: string | null }>;
  clearLocalCache: () => Promise<void>;
}

const defaultSettings = api.getDefaultSettings();

async function persistSnapshot(get: () => SiteStore): Promise<void> {
  const s = get();
  await setCachedSiteData({
    rooms: s.rooms,
    gallery: s.gallery,
    testimonials: s.testimonials,
    settings: s.settings,
    availability: s.availability,
    contacts: s.contacts,
  });
}

export const useSiteStore = create<SiteStore>((set, get) => {
  // Keep sync status reactive inside React
  if (typeof window !== 'undefined') {
    api.subscribeSyncStatus((status) => {
      set({ syncStatus: status });
    });
    api.initQueueAutoSync();
  }

  return {
    rooms: [],
    gallery: [],
    testimonials: [],
    settings: defaultSettings,
    availability: {},
    contacts: [],
    isLoading: false,
    hasHydrated: false,
    error: null,
    syncStatus: {
      pendingCount: 0,
      cachedImagesCount: 0,
      syncing: false,
      lastSyncedAt: null,
      lastError: null,
      backendMode: 'sheets-legacy',
    },

    hydrateFromCache: async () => {
      const cached = await getCachedSiteData();
      if (cached?.value) {
        set({
          rooms: cached.value.rooms || [],
          gallery: cached.value.gallery || [],
          testimonials: cached.value.testimonials || [],
          settings: cached.value.settings || defaultSettings,
          availability: cached.value.availability || {},
          contacts: cached.value.contacts || [],
          hasHydrated: true,
        });
      }
    },

    fetchAllData: async (forceNetwork = false) => {
      const cached = await getCachedSiteData();
      if (cached?.value && !get().hasHydrated) {
        // Show cached content instantly with zero spinner!
        set({
          rooms: cached.value.rooms || [],
          gallery: cached.value.gallery || [],
          testimonials: cached.value.testimonials || [],
          settings: cached.value.settings || defaultSettings,
          availability: cached.value.availability || {},
          contacts: cached.value.contacts || [],
          hasHydrated: true,
          isLoading: false,
        });
      } else if (!cached?.value && !get().hasHydrated) {
        set({ isLoading: true, error: null });
      }

      // Background revalidate from Google Drive JSON / Apps Script
      try {
        const response = await api.getAllData({ forceNetwork: true || forceNetwork });
        if (response.success && response.data) {
          set({
            rooms: response.data.rooms || [],
            gallery: response.data.gallery || [],
            testimonials: response.data.testimonials || [],
            settings: { ...defaultSettings, ...(response.data.settings || {}) },
            availability: response.data.availability || get().availability || {},
            contacts: response.data.contacts || get().contacts || [],
            isLoading: false,
            hasHydrated: true,
            error: null,
          });
        } else {
          set({
            error: response.error || 'Failed to fetch data',
            isLoading: false,
            hasHydrated: true,
          });
        }
      } catch {
        set({ error: 'Failed to fetch data', isLoading: false, hasHydrated: true });
      }
    },

    upsertRoomLocal: async (room) => {
      const current = get().rooms;
      const idx = current.findIndex((r) => r.id === room.id);
      const next = idx >= 0 ? current.map((r) => (r.id === room.id ? room : r)) : [...current, room];
      set({ rooms: next });
      await persistSnapshot(get);
    },

    removeRoomLocal: async (id) => {
      set({ rooms: get().rooms.filter((r) => r.id !== id) });
      await persistSnapshot(get);
    },

    upsertGalleryLocal: async (item) => {
      const current = get().gallery;
      const idx = current.findIndex((g) => g.id === item.id);
      const next = idx >= 0 ? current.map((g) => (g.id === item.id ? item : g)) : [...current, item];
      set({ gallery: next });
      await persistSnapshot(get);
    },

    removeGalleryLocal: async (id) => {
      set({ gallery: get().gallery.filter((g) => g.id !== id) });
      await persistSnapshot(get);
    },

    upsertTestimonialLocal: async (item) => {
      const current = get().testimonials;
      const idx = current.findIndex((t) => t.id === item.id);
      const next = idx >= 0 ? current.map((t) => (t.id === item.id ? item : t)) : [...current, item];
      set({ testimonials: next });
      await persistSnapshot(get);
    },

    removeTestimonialLocal: async (id) => {
      set({ testimonials: get().testimonials.filter((t) => t.id !== id) });
      await persistSnapshot(get);
    },

    updateSettingsLocal: async (settings) => {
      set({ settings });
      await persistSnapshot(get);
    },

    updateAvailabilityLocal: async (availability) => {
      set({ availability });
      await persistSnapshot(get);
    },

    addContactLocal: async (contact) => {
      set({ contacts: [contact, ...get().contacts] });
      await persistSnapshot(get);
    },

    triggerSyncNow: async () => {
      return api.flushQueue();
    },

    clearLocalCache: async () => {
      await clearSiteDataCache();
      await clearAllTempImages();
      set({ hasHydrated: false });
      await get().fetchAllData(true);
    },
  };
});

// ==================== ADMIN STORE ====================

export const useAdminStore = create<AdminState>((set) => {
  const stored = typeof window !== 'undefined' ? localStorage.getItem('sewakunj-admin') : null;
  let initial = { isAuthenticated: false, token: null as string | null };
  try {
    if (stored) initial = JSON.parse(stored);
  } catch {
    initial = { isAuthenticated: false, token: null };
  }

  return {
    isAuthenticated: initial.isAuthenticated || false,
    token: initial.token || null,

    login: async (password: string) => {
      try {
        const response = await api.adminLogin(password);
        if (response.success && response.data?.token) {
          const newState = { isAuthenticated: true, token: response.data.token };
          set(newState);
          localStorage.setItem('sewakunj-admin', JSON.stringify(newState));
          return true;
        }
        return false;
      } catch (error) {
        console.error('Login error:', error);
        return false;
      }
    },

    logout: () => {
      const newState = { isAuthenticated: false, token: null };
      set(newState);
      localStorage.setItem('sewakunj-admin', JSON.stringify(newState));
    },
  };
});
