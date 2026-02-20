// path: /src/lib/menuCache.ts
import NodeCache from 'node-cache';

/**
 * In-Memory Menu Cache with 12-hour TTL
 * Stores daily menu items added by admin
 * Auto-expires after 12 hours
 * Images stored as base64
 */

// Local interface extending the shared one for stricter category typing in cache
export interface CachedMenuItem extends SharedMenuItem {
  category: 'dinner' | 'snack' | 'beverage' | 'Thali' | 'special' | 'none';
}

import { MenuItem as SharedMenuItem } from '@/types';

// Initialize cache with 12-hour TTL
const MENU_TTL_HOURS = parseInt(process.env.MENU_TTL_HOURS || '12', 10);
const TTL_SECONDS = MENU_TTL_HOURS * 60 * 60;

// Cache instance
const menuCache = new NodeCache({
  stdTTL: TTL_SECONDS,
  checkperiod: 600, // Check for expired items every 10 minutes
  useClones: false, // Better performance
});

/**
 * Get all menu items from cache
 */
export function getAllMenuItems(): CachedMenuItem[] {
  const keys = menuCache.keys();
  const items: CachedMenuItem[] = [];

  for (const key of keys) {
    const item = menuCache.get<CachedMenuItem>(key);
    if (item) {
      items.push(item);
    }
  }

  // Sort by addedAt (newest first)
  return items.sort((a, b) => {
    const timeA = a.addedAt ? new Date(a.addedAt).getTime() : 0;
    const timeB = b.addedAt ? new Date(b.addedAt).getTime() : 0;
    return timeB - timeA;
  });
}

/**
 * Get menu item by ID
 */
export function getMenuItem(id: string): CachedMenuItem | null {
  const item = menuCache.get<CachedMenuItem>(id);
  return item || null;
}

/**
 * Add menu item to cache
 */
export function addMenuItem(item: Omit<CachedMenuItem, 'id' | 'addedAt' | 'expiresAt' | 'isAvailable'>): CachedMenuItem {
  const id = generateId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TTL_SECONDS * 1000);

  const menuItem: CachedMenuItem = {
    ...item,
    id,
    _id: id, // Mapping for shared interface compatibility
    nameEnglish: item.nameEnglish,
    nameMarathi: item.nameMarathi,
    description: item.description || '',
    price: item.price,
    category: item.category,
    isAvailable: true,
    available: true,
    addedAt: now,
    expiresAt,
  };

  menuCache.set(id, menuItem, TTL_SECONDS);

  console.log(` Menu item added: ${menuItem.nameMarathi} (expires at ${expiresAt.toLocaleString()})`);

  return menuItem;
}

/**
 * Update menu item
 */
export function updateMenuItem(id: string, updates: Partial<Omit<CachedMenuItem, 'id' | 'addedAt' | 'expiresAt'>>): CachedMenuItem | null {
  const existing = menuCache.get<CachedMenuItem>(id);

  if (!existing) {
    return null;
  }

  const updated: CachedMenuItem = {
    ...existing,
    ...updates,
  };

  // Preserve original TTL
  const ttl = menuCache.getTtl(id);
  const remainingTTL = ttl ? Math.floor((ttl - Date.now()) / 1000) : TTL_SECONDS;

  menuCache.set(id, updated, remainingTTL);

  console.log(` Menu item updated: ${updated.nameMarathi}`);

  return updated;
}

/**
 * Delete menu item
 */
export function deleteMenuItem(id: string): boolean {
  const deleted = menuCache.del(id);

  if (deleted) {
    console.log(` Menu item deleted: ${id}`);
  }

  return deleted > 0;
}

/**
 * Clear all menu items (admin action)
 */
export function clearAllMenuItems(): void {
  menuCache.flushAll();
  console.log(' All menu items cleared from cache');
}

/**
 * Get menu statistics
 */
export function getMenuStats() {
  const items = getAllMenuItems();
  const now = new Date();

  return {
    totalItems: items.length,
    categories: [...new Set(items.map(item => item.category))],
    availableItems: items.filter(item => item.isAvailable).length,
    oldestExpiry: items.length > 0
      ? Math.min(...items.map(item => item.expiresAt ? new Date(item.expiresAt).getTime() : Infinity))
      : null,
    timeUntilExpiry: items.length > 0
      ? Math.min(...items.map(item => item.expiresAt ? new Date(item.expiresAt).getTime() - now.getTime() : Infinity))
      : null,
  };
}

/**
 * Generate unique ID for menu item
 */
function generateId(): string {
  return `menu_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Validate image size (max 500KB)
 */
export function validateImageSize(base64Image: string): boolean {
  const MAX_SIZE_KB = parseInt(process.env.MAX_IMAGE_SIZE_KB || '500', 10);

  // Calculate base64 size in KB
  const sizeInBytes = (base64Image.length * 3) / 4;
  const sizeInKB = sizeInBytes / 1024;

  return sizeInKB <= MAX_SIZE_KB;
}

// Event listeners for cache events
// Event listeners for cache events
menuCache.on('expired', (key: string, value: CachedMenuItem) => {
  console.log(`Menu item expired: ${value.nameMarathi} (${key})`);
});

menuCache.on('del', (key: string, value: CachedMenuItem) => {
  console.log(`Menu item deleted: ${key}`);
});

export default menuCache;
