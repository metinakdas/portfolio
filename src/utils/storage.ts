import { Platform } from 'react-native';

const hasWebStorage = (): boolean => Platform.OS === 'web' && typeof localStorage !== 'undefined';

/**
 * Minimal synchronous key-value storage.
 * Persists on web via localStorage; on native it is a no-op until a native
 * storage module is added.
 */
export const storage = {
  getItem(key: string): string | null {
    try {
      return hasWebStorage() ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      if (hasWebStorage()) {
        localStorage.setItem(key, value);
      }
    } catch {
      // Storage can be unavailable (private mode, blocked site data).
    }
  },
  removeItem(key: string): void {
    try {
      if (hasWebStorage()) {
        localStorage.removeItem(key);
      }
    } catch {
      // Same as above: nothing to clean up when storage is unavailable.
    }
  },
};
