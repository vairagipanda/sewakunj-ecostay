// ==================== DATA TYPES ====================

export interface Room {
  id: string;
  name: string;
  description: string;
  price: number;
  priceUnit: 'night' | 'person' | 'room';
  image: string;
  imageId?: string;
  badge?: string;
  amenities: string[];
  maxGuests?: number;
  bedType?: string;
  size?: string;
  order: number;
  active?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  image: string;
  imageId?: string;
  category?: string;
  order: number;
  active?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  avatar?: string;
  avatarId?: string;
  date?: string;
  order: number;
  active?: boolean;
}

export interface Settings {
  siteName: string;
  tagline: string;
  about: string;
  address: string;
  email: string;
  phones: string[];
  logo?: string;
  driveFolderName?: string;
  driveOwnerEmail?: string;
  social?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
  features?: Feature[];
}

export interface Feature {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface Contact {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  guests?: string;
  adults?: string;
  children?: string;
  preferredDates?: string;
  message: string;
  timestamp?: string;
}

export type DayStatus = 'available' | 'limited' | 'booked';

export interface AvailabilityMap {
  [isoDate: string]: DayStatus;
}

// ==================== QUEUE & CACHE TYPES ====================

export type QueueAction =
  | 'saveRoom'
  | 'deleteRoom'
  | 'saveGallery'
  | 'deleteGallery'
  | 'saveTestimonial'
  | 'deleteTestimonial'
  | 'saveSettings'
  | 'saveAvailability'
  | 'submitContact'
  | 'saveImage';

export interface QueueItem {
  id: string;
  action: QueueAction;
  payload: Record<string, unknown>;
  createdAt: number;
  retries: number;
  status: 'pending' | 'syncing' | 'failed';
  lastError?: string;
  cacheImageKey?: string;
}

export interface SyncStatus {
  pendingCount: number;
  cachedImagesCount: number;
  syncing: boolean;
  lastSyncedAt: number | null;
  lastError: string | null;
  backendMode: 'drive-json' | 'sheets-legacy';
}

// ==================== API TYPES ====================

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  queued?: boolean;
}

export interface SiteData {
  rooms: Room[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  settings: Settings;
  availability?: AvailabilityMap;
  contacts?: Contact[];
  storage?: {
    mode?: string;
    folderName?: string;
    folderId?: string;
    ownerEmail?: string;
  };
}

// ==================== ADMIN TYPES ====================

export interface AdminState {
  isAuthenticated: boolean;
  token: string | null;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
}

export interface FormState {
  isSubmitting: boolean;
  error: string | null;
  success: boolean;
}

// ==================== IMAGE UPLOAD ====================

export interface ImageUploadResponse {
  success: boolean;
  url?: string;
  imageId?: string;
  error?: string;
}
