import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

type IdleWindow = Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number };

let isReady = Platform.OS !== 'web' || typeof window === 'undefined';
const listeners = new Set<() => void>();

const markReady = () => {
  isReady = true;
  listeners.forEach((listener) => listener());
  listeners.clear();
};

if (!isReady) {
  const whenIdle = () => {
    const idle = window as IdleWindow;
    if (idle.requestIdleCallback) {
      idle.requestIdleCallback(markReady, { timeout: 1500 });
    } else {
      setTimeout(markReady, 200);
    }
  };
  if (document.readyState === 'complete') {
    whenIdle();
  } else {
    window.addEventListener('load', whenIdle, { once: true });
  }
}

/**
 * True once the page has finished loading and the browser has had an idle
 * moment (always true on native). Heavy extras that are not part of the first
 * view (the rooftop video, the Rive runtime) wait for it, so on slow
 * connections they don't compete with the text and the main image.
 */
export const usePageReady = (): boolean => {
  const [ready, setReady] = useState(isReady);
  useEffect(() => {
    if (ready) {
      return;
    }
    if (isReady) {
      // Became ready between render and effect.
      const handle = setTimeout(() => setReady(true), 0);
      return () => clearTimeout(handle);
    }
    const listener = () => setReady(true);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, [ready]);
  return ready;
};
