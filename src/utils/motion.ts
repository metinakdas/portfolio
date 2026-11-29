import { Platform } from 'react-native';

const matches = (query: string): boolean =>
  Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;

/**
 * True when the visitor has asked their system for less motion (web only).
 * Heavy, endless motion is then left out: the rooftop video, the Lottie scene
 * and Rive animations that have a still frame show that still instead. Short
 * CSS animations are cut by the rule in public/index.html.
 */
export const prefersReducedMotion = (): boolean => matches('(prefers-reduced-motion: reduce)');

/** True on touch-first devices (web only), where iOS zooms into inputs with text smaller than 16px. */
export const isTouchDevice = (): boolean => matches('(pointer: coarse)');
