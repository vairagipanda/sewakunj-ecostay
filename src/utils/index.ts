import { VALIDATION } from '@/config';
import { cacheAndQueueImage } from '@/services/api';
import type { ImageUploadResponse } from '@/types';

// ==================== CLASS NAME UTILITIES ====================

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

// ==================== IMAGE COMPRESSION + INDEXEDDB QUEUE -> DRIVE JSON ====================

export function compressImageToDataUrl(
  file: File,
  maxWidth = VALIDATION.maxCompressedWidth,
  quality = VALIDATION.compressedQuality
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to load image'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToDriveQueue(
  file: File,
  entityType: 'room' | 'gallery' | 'testimonial' | 'settings',
  entityId: string
): Promise<ImageUploadResponse & { cacheImageKey?: string }> {
  try {
    if (!VALIDATION.allowedImageTypes.includes(file.type)) {
      return {
        success: false,
        error: 'Invalid file type. Please upload JPG, PNG, or WebP images.',
      };
    }

    if (file.size > VALIDATION.maxImageSize) {
      return {
        success: false,
        error: 'File too large. Maximum size is 5MB.',
      };
    }

    const dataUrl = await compressImageToDataUrl(file);
    const imageId = `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const { cacheImageKey } = await cacheAndQueueImage({
      id: imageId,
      entityType,
      entityId,
      dataUrl,
      filename: file.name,
      mimeType: 'image/jpeg',
    });

    return {
      success: true,
      url: dataUrl,
      imageId,
      cacheImageKey,
    };
  } catch (error) {
    console.error('Image preparation error:', error);
    return {
      success: false,
      error: 'Failed to process image. Please try again.',
    };
  }
}

export function getImageUrl(url: string): string {
  if (!url) return '';
  return url;
}

// ==================== STRING UTILITIES ====================

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ==================== NUMBER UTILITIES ====================

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

// ==================== DATE UTILITIES ====================

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

export function formatRelativeTime(date: string | Date | number): string {
  const d = typeof date === 'object' ? date : new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
}

// ==================== VALIDATION UTILITIES ====================

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.replace(/\s+/g, ''));
}

export function generateId(): string {
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// ==================== SCROLL UTILITIES ====================

export function scrollToTop(smooth = true): void {
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
}

export function scrollToElement(elementId: string, offset = 80): void {
  const element = document.getElementById(elementId);
  if (element) {
    window.scrollTo({ top: element.offsetTop - offset, behavior: 'smooth' });
  }
}
