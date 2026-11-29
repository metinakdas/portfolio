import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

/**
 * Tracks whether an element is on (or near) the screen, in both directions.
 * Endless animations use it to stop while nobody can see them: on web every
 * JS-driven frame re-renders its component, so off-screen loops are pure waste.
 * `hasBeenOnScreen` stays true after the first time, for loading heavy content
 * only when it is first needed. (`useInView` is the one-shot version used for reveal effects.)
 *
 * @param margin How far outside the viewport still counts as visible (px).
 */
export const useOnScreen = <T>(margin = 150) => {
  const ref = useRef<T | null>(null);
  const [state, setState] = useState(() => ({ isOnScreen: Platform.OS !== 'web', hasBeenOnScreen: Platform.OS !== 'web' }));

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    const node = ref.current as unknown as Element | null;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setState({ isOnScreen: true, hasBeenOnScreen: true });
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isOnScreen = Boolean(entry?.isIntersecting);
        setState((previous) => ({ isOnScreen, hasBeenOnScreen: previous.hasBeenOnScreen || isOnScreen }));
      },
      { rootMargin: `${margin}px`, threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [margin]);

  return { ref, ...state };
};
