import { Platform } from 'react-native';

type EventData = Record<string, string | number>;
type UmamiWindow = Window & { umami?: { track: (event: string, data?: EventData) => void } };

/** Umami keeps event names up to 50 characters. */
const MAX_NAME = 50;

/**
 * Sends an event to the visitor statistics (Umami, loaded by public/index.html; web only).
 * Cookie-free and anonymous. Never pass anything a visitor typed: only fixed page text.
 * Does nothing where the statistics script is missing or blocked.
 */
export const trackEvent = (name: string, data?: EventData): void => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return;
  }
  try {
    (window as UmamiWindow).umami?.track(name.slice(0, MAX_NAME), data);
  } catch {
    // Statistics must never break the page.
  }
};
