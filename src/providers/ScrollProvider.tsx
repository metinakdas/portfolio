import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ComponentRef,
  type PropsWithChildren,
  type RefObject,
} from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollView, View } from 'react-native';

import type { SectionId } from '@/constants/sections';

type ScrollViewInstance = ComponentRef<typeof ScrollView>;
type ViewInstance = ComponentRef<typeof View>;

interface ScrollContextValue {
  scrollViewRef: RefObject<ScrollViewInstance | null>;
  handleScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  registerSection: (id: SectionId, node: ViewInstance | null) => void;
  scrollToSection: (id: SectionId) => void;
  scrollToTop: () => void;
}

const ScrollContext = createContext<ScrollContextValue | null>(null);

export function ScrollProvider({ children }: PropsWithChildren) {
  const scrollViewRef = useRef<ScrollViewInstance | null>(null);
  const scrollOffsetY = useRef(0);
  const sectionNodes = useRef<Partial<Record<SectionId, ViewInstance | null>>>({});

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollOffsetY.current = event.nativeEvent.contentOffset.y;
  }, []);

  const registerSection = useCallback((id: SectionId, node: ViewInstance | null) => {
    sectionNodes.current[id] = node;
  }, []);

  /**
   * Section positions are measured at scroll time instead of being cached:
   * content above a section can change height (language switch, font load,
   * window resize) without the section itself being laid out again.
   */
  const scrollToSection = useCallback((id: SectionId) => {
    const scrollView = scrollViewRef.current;
    const section = sectionNodes.current[id];
    if (!scrollView || !section) {
      return;
    }

    (scrollView as unknown as ViewInstance).measure((_x, _y, _width, _height, _pageX, scrollViewPageY) => {
      section.measure((_sx, _sy, _sWidth, _sHeight, _sPageX, sectionPageY) => {
        const targetY = scrollOffsetY.current + (sectionPageY - scrollViewPageY);
        scrollView.scrollTo({ y: Math.max(0, targetY), animated: true });
      });
    });
  }, []);

  const scrollToTop = useCallback(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const value = useMemo(
    () => ({ scrollViewRef, handleScroll, registerSection, scrollToSection, scrollToTop }),
    [handleScroll, registerSection, scrollToSection, scrollToTop],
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
