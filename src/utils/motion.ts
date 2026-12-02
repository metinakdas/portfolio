import { Platform } from 'react-native';

const matches = (query: string): boolean =>
  Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;

/*
 * The system's "reduce motion" setting is deliberately not followed (owner's decision, 2026-12-02):
 * it is often switched off on company computers for speed, and the site's animations are part of
 * its look. Every animation plays for every visitor.
 */

/** True on touch-first devices (web only), where iOS zooms into inputs with text smaller than 16px. */
export const isTouchDevice = (): boolean => matches('(pointer: coarse)');
