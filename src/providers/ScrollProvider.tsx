import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ComponentRef, type PropsWithChildren, type RefObject, useState } from 'react';
import { Animated, Platform, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView, type View, Dimensions } from 'react-native';

import type { SectionId } from '@/constants/sections';
import { DESKTOP_NAV_HEIGHT_REM } from '@/constants/theme';
import { getNavRem, getRem, isCompactNav } from '@/hooks/useBreakpoint';
import { prefersReducedMotion } from '@/utils/motion';

type ScrollViewInstance = ComponentRef<typeof ScrollView>;
type ViewInstance = ComponentRef<typeof View>;

interface ScrollContextValue {
  scrollViewRef: RefObject<ScrollViewInstance | null>;
  /** Live vertical offset, for scroll-linked animations. */
  scrollY: Animated.Value;
  handleScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  registerSection: (id: SectionId, node: ViewInstance | null) => void;
  /** The registered view of a section (for scroll-spy), or null. */
  getSectionNode: (id: SectionId) => ViewInstance | null;
  scrollToSection: (id: SectionId) => void;
  scrollToTop: () => void;
  /** Called when a section is asked for before it exists, so the page can start building it. */
  setBuildTrigger: (trigger: (() => void) | null) => void;
}

const ScrollContext = createContext<ScrollContextValue | null>(null);

/** Height of the fixed menu bar (rem): the phone bar (phones and tablets) and the desktop one (see Navbar.tsx). */
const MOBILE_MENU_BAR_REM = 4.55;
const menuBarHeight = (): number => {
  const { width } = Dimensions.get('window');
  if (isCompactNav(width)) {
    return MOBILE_MENU_BAR_REM * getNavRem(width);
  }
  return DESKTOP_NAV_HEIGHT_REM * getRem(width);
};

/** How long a request for a section that is not built yet stays valid (ms). */
const PENDING_LIFETIME = 20000;
/** Wait after a late section appears before scrolling to it (ms). */
const PENDING_DELAY = 120;
/**
 * After a jump the target is measured again every FOLLOW_STEP ms: blocks above it may
 * still be building and push it down. Done once it has stayed put FOLLOW_STABLE times
 * in a row, or after FOLLOW_MAX ms.
 */
const FOLLOW_STEP = 250;
const FOLLOW_STABLE = 4;
const FOLLOW_MAX = 8000;

export function ScrollProvider({ children }: PropsWithChildren) {
  const scrollViewRef = useRef<ScrollViewInstance | null>(null);
  const [scrollY] = useState(() => new Animated.Value(0));
  const scrollOffsetY = useRef(0);
  const sectionNodes = useRef<Partial<Record<SectionId, ViewInstance | null>>>({});
  const pendingSection = useRef<{ id: SectionId; at: number } | null>(null);
  const buildTrigger = useRef<(() => void) | null>(null);
  /** When the visitor last scrolled by hand (wheel, touch, keys): a late automatic scroll must not fight them. */
  const lastManualScrollAt = useRef(0);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    const mark = () => {
      lastManualScrollAt.current = Date.now();
    };
    const options = { passive: true, capture: true } as const;
    window.addEventListener('wheel', mark, options);
    window.addEventListener('touchmove', mark, options);
    return () => {
      window.removeEventListener('wheel', mark, options);
      window.removeEventListener('touchmove', mark, options);
    };
  }, []);

  /**
   * On native the offset is pushed into `scrollY` on the UI thread (native
   * driver), so scroll-linked transforms never lag behind the scroll. Web has
   * no native driver; there the value is set from the scroll event, and the
   * frame-critical sticky lift relies on CSS instead.
   */
  const handleScroll = useMemo(
    () =>
      Platform.OS === 'web'
        ? (event: NativeSyntheticEvent<NativeScrollEvent>) => scrollY.setValue(event.nativeEvent.contentOffset.y)
        : Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true }),
    [scrollY],
  );

  // Mirrors the offset for imperative scrolling (scrollToSection).
  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      scrollOffsetY.current = value;
    });
    return () => scrollY.removeListener(id);
  }, [scrollY]);

  /**
   * Section positions are measured at scroll time instead of being cached:
   * content above a section can change height (language switch, font load,
   * window resize) without the section itself being laid out again.
   */
  const followToken = useRef(0);
  const scrollToNode = useCallback((section: ViewInstance) => {
    const token = ++followToken.current;
    const startedAt = Date.now();
    let isGoingUp: boolean | null = null;
    let lastTarget: number | null = null;
    let stableCount = 0;

    const step = () => {
      const scrollView = scrollViewRef.current;
      // Stop if another jump started or the visitor has taken over the scrolling.
      if (!scrollView || token !== followToken.current || lastManualScrollAt.current > startedAt) {
        return;
      }
      (scrollView as unknown as ViewInstance).measure((_x, _y, _width, _height, _pageX, scrollViewPageY) => {
        section.measure((_sx, _sy, _sWidth, _sHeight, _sPageX, sectionPageY) => {
          if (token !== followToken.current) {
            return;
          }
          // Where the section starts in the page, whatever the current scroll position.
          const sectionTop = scrollOffsetY.current + (sectionPageY - scrollViewPageY);
          // Scrolling up brings the menu bar back over the top of the page: stop short of it, so
          // the section's heading is not hidden underneath. (Going down, the bar slides away.)
          if (isGoingUp === null) {
            isGoingUp = sectionTop < scrollOffsetY.current;
          }
          const target = Math.max(0, isGoingUp ? sectionTop - menuBarHeight() : sectionTop);
          if (lastTarget === null || Math.abs(target - lastTarget) > 2) {
            scrollView.scrollTo({ y: target, animated: !prefersReducedMotion() });
            lastTarget = target;
            stableCount = 0;
          } else {
            stableCount += 1;
          }
          if (stableCount < FOLLOW_STABLE && Date.now() - startedAt < FOLLOW_MAX) {
            setTimeout(step, FOLLOW_STEP);
          }
        });
      });
    };
    step();
  }, []);

  const registerSection = useCallback(
    (id: SectionId, node: ViewInstance | null) => {
      sectionNodes.current[id] = node;
      // A link to this section was used before it was built: go there now (scrollToNode keeps
      // following it while the blocks above are still being built).
      const pending = pendingSection.current;
      if (node && pending?.id === id) {
        pendingSection.current = null;
        if (Date.now() - pending.at < PENDING_LIFETIME) {
          setTimeout(() => {
            // Not if the visitor has taken over the scrolling since they pressed the link.
            if (sectionNodes.current[id] === node && lastManualScrollAt.current < pending.at) {
              scrollToNode(node);
            }
          }, PENDING_DELAY);
        }
      }
    },
    [scrollToNode],
  );

  const scrollToSection = useCallback(
    (id: SectionId) => {
      const section = sectionNodes.current[id];
      if (!section) {
        // Later sections are built after the first screen (see HomeScreen): remember the
        // request, start building, and scroll when the section registers itself.
        followToken.current += 1;
        pendingSection.current = { id, at: Date.now() };
        buildTrigger.current?.();
        // Move at once, so the press visibly does something: down to where the page is being built.
        scrollViewRef.current?.scrollToEnd({ animated: !prefersReducedMotion() });
        return;
      }
      pendingSection.current = null;
      scrollToNode(section);
    },
    [scrollToNode],
  );

  const setBuildTrigger = useCallback((trigger: (() => void) | null) => {
    buildTrigger.current = trigger;
  }, []);

  const getSectionNode = useCallback((id: SectionId) => sectionNodes.current[id] ?? null, []);

  const scrollToTop = useCallback(() => {
    followToken.current += 1;
    pendingSection.current = null;
    scrollViewRef.current?.scrollTo({ y: 0, animated: !prefersReducedMotion() });
  }, []);

  const value = useMemo(
    () => ({ scrollViewRef, scrollY, handleScroll, registerSection, getSectionNode, scrollToSection, scrollToTop, setBuildTrigger }),
    [scrollY, handleScroll, registerSection, getSectionNode, scrollToSection, scrollToTop, setBuildTrigger],
  );

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}

export const useScroll = (): ScrollContextValue => {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScroll must be used within a ScrollProvider');
  }
  return context;
};
