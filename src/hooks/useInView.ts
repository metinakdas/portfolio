import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

/**
 * Reports once whether the referenced element has reached a line of the
 * viewport. `triggerLine` mirrors GSAP ScrollTrigger's `start: "top N%"`:
 * 0.8 fires when the element's top passes 80% of the viewport height.
 * Native platforms report `true` immediately, so content is never left hidden
 * where the observer does not exist.
 */
export const useInView = <T>(triggerLine = 0.8) => {
  const ref = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(Platform.OS !== 'web');

  useEffect(() => {
    if (Platform.OS !== 'web' || isInView) {
      return;
    }
    const node = ref.current as unknown as Element | null;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const bottomInset = Math.round((1 - triggerLine) * 100);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: `0px 0px -${bottomInset}% 0px`, threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isInView, triggerLine]);

  return { ref, isInView };
};
