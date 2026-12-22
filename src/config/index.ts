// Configuration for the application

export const API_CONFIG = {
  // Google Apps Script Web App URL (supports v4 Drive JSON + legacy Sheets fallback)
  SCRIPT_URL:
    import.meta.env.VITE_SCRIPT_URL ||
    'https://script.google.com/macros/s/AKfycbzkJatKb10lJ-XbzWBojfavSIN_sSglJQOC_D4Ucoc-OQaYZJrC6DHnlXxC4hgPMUvW/exec',

  // Target Google Drive storage metadata (used by Apps Script v4 Drive JSON backend)
  DRIVE_OWNER_EMAIL: import.meta.env.VITE_DRIVE_OWNER_EMAIL || 'bikrammondalrr840@gmail.com',
  DRIVE_FOLDER_NAME: import.meta.env.VITE_DRIVE_FOLDER_NAME || 'Sewakunj-Eco-Stay-Data',

  // Optional external upload fallback
  IMGBB_API_KEY: import.meta.env.VITE_IMGBB_API_KEY || '',
  IMGBB_UPLOAD_URL: 'https://api.imgbb.com/1/upload',
};

// Site Configuration
export const SITE_CONFIG = {
  siteName: 'Sewakunj Eco Stay',
  tagline: 'Nature • Connection • Renewal',
  defaultLogo: 'https://i.ibb.co/5gpdRf88/lg.png',
  heroImage:
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2070&auto=format&fit=crop',
  cabinImage:
    'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?q=80&w=1200&auto=format&fit=crop',
  familyNatureImage:
    'https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1200&auto=format&fit=crop',
  campfireImage:
    'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?q=80&w=1400&auto=format&fit=crop',
  polaroidImage:
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=900&auto=format&fit=crop',
  placeholderImage:
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
  mealImage:
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop',
  trailImage:
    'https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=800&auto=format&fit=crop',
  contactEmail: 'himadridaskol@gmail.com',
  contactPhones: ['9874178324', '9051441326', '9830471324'],
  address: 'Charkhole, Lulagaon Khasmahal, West Bengal 734301',
};

// Feature flags
export const FEATURES = {
  enableBooking: true,
  enablePayments: false,
  enableReviews: true,
  enableGalleryUpload: true,
};

// Validation rules
export const VALIDATION = {
  minPasswordLength: 6,
  maxRoomPrice: 100000,
  maxImageSize: 5 * 1024 * 1024, // 5MB
  maxCompressedWidth: 1200,
  compressedQuality: 0.78,
  allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
};

// IndexedDB cache settings
export const CACHE_CONFIG = {
  dbName: 'sewakunj-db',
  dbVersion: 1,
  siteDataTTL: 10 * 60 * 1000, // 10 minutes stale-while-revalidate
  maxRetries: 5,
};

// UI Configuration
export const UI_CONFIG = {
  maxRoomsPerPage: 9,
  maxGalleryPerPage: 16,
  maxTestimonialsShow: 6,
  animationDuration: 300,
};
