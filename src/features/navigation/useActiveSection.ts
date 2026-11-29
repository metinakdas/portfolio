import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

import { SECTION_IDS, type SectionId } from '@/constants/sections';
import { useScroll } from '@/providers/ScrollProvider';

/** A section becomes current once its top passes this fraction of the viewport height. */
const ACTIVE_LINE = 0.4;

/**
 * Section whose top edge last crossed the upper part of the viewport, or null
 * above the first one. Web only: it reads the sections' DOM rectangles.
 */
export function useActiveSection(): SectionId | null {
  const { scrollY, getSectionNode } = useScroll();
  const { height: viewportHeight } = useWindowDimensions();
  const [active, setActive] = useState<SectionId | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: SectionId | null = null;
      for (const id of SECTION_IDS) {
        const node = getSectionNode(id) as unknown as HTMLElement | null;
        if (node && node.getBoundingClientRect().top <= viewportHeight * ACTIVE_LINE) {
          current = id;
        }
      }
      setActive(current);
    };
    const listener = scrollY.addListener(() => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    });
    update();
    return () => {
      scrollY.removeListener(listener);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, [getSectionNode, scrollY, viewportHeight]);

  return active;
}
