import { startTransition, useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

/** Longest wait (ms) for an idle moment before the next block is mounted anyway. */
const IDLE_TIMEOUT = 250;

/**
 * Number of page blocks to render. On web the first block (the hero) renders
 * right away; the others wait until `startDelay` ms have passed (the hero's
 * intro animation) or `start()` is called (the visitor scrolls), then each one
 * is added in its own idle moment. The first screen paints quickly, the intro
 * animation keeps the main thread to itself, and building the long page never
 * blocks the main thread in one go. Native renders everything at once.
 */
export const useStagedMount = (total: number, startDelay: number) => {
  const isWeb = Platform.OS === 'web';
  const [mounted, setMounted] = useState(isWeb ? 1 : total);
  const [isStarted, setIsStarted] = useState(!isWeb);

  const start = useCallback(() => setIsStarted(true), []);

  useEffect(() => {
    if (isStarted) {
      return;
    }
    const handle = setTimeout(start, startDelay);
    return () => clearTimeout(handle);
  }, [isStarted, start, startDelay]);

  useEffect(() => {
    if (!isStarted || mounted >= total || typeof window === 'undefined') {
      return;
    }
    const idle = window as IdleWindow;
    // A transition: React renders the new block in small slices and yields to input and
    // painting in between, instead of blocking the main thread for the whole render.
    const next = () => startTransition(() => setMounted((count) => Math.min(total, count + 1)));
    if (idle.requestIdleCallback && idle.cancelIdleCallback) {
      const handle = idle.requestIdleCallback(next, { timeout: IDLE_TIMEOUT });
      return () => idle.cancelIdleCallback?.(handle);
    }
    const handle = setTimeout(next, 16);
    return () => clearTimeout(handle);
  }, [isStarted, mounted, total]);

  return { mounted, start, isStarted };
};
