import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/constants/theme';
import { useScroll } from '@/providers/ScrollProvider';

/** Hidden once the page is scrolled further than this (px); back at the top it shows again. */
const HIDE_AFTER = 40;
/** Distance from the bottom of the screen (px), above the phone's safe area. */
const BOTTOM_GAP = 20;
const SIZE = 44;
/** Free space kept between the arrow and the About heading (px). */
const CLEARANCE = 12;
/** Sections are built a moment after the first paint: measure again then. */
const REMEASURE_AFTER = [300, 1000, 2500];

// Keyframes go through StyleSheet.create: inline animationKeyframes may produce no @keyframes on web.
const styles = StyleSheet.create({
  bounce: {
    animationKeyframes: [{ '0%': { transform: [{ translateY: 0 }] }, '50%': { transform: [{ translateY: 6 }] }, '100%': { transform: [{ translateY: 0 }] } }],
    animationDuration: '1.6s',
    animationIterationCount: 'infinite',
    animationTimingFunction: 'ease-in-out',
  } as ViewStyle,
});

/**
 * Where the arrow goes on the first screen (px from the top of the page), or null for its usual
 * place at the bottom of the screen. On some phone heights the About heading reaches the bottom
 * of the first screen; the arrow then moves below the heading if there is room, otherwise into
 * the empty band between the rooftop scene and the heading, so it never covers the text.
 */
function placeClearOfHeading(heading: HTMLElement | null, scrollTop: number): number | null {
  if (!heading || typeof window === 'undefined') return null;
  const screenHeight = window.innerHeight;
  const rect = heading.getBoundingClientRect();
  const top = rect.top + scrollTop;
  const bottom = rect.bottom + scrollTop;
  const usualTop = screenHeight - BOTTOM_GAP - SIZE;
  const overlaps = top < usualTop + SIZE + CLEARANCE && bottom > usualTop - CLEARANCE;
  if (!overlaps) return null;
  const below = bottom + CLEARANCE;
  if (below + SIZE <= screenHeight - 6) return below;
  return top - CLEARANCE - SIZE;
}

/**
 * Phones: a round arrow at the bottom of the first screen, saying there is more
 * below (the rooftop scene ends past the fold). A tap goes to the first section;
 * it hides while the page is scrolled and comes back at the top.
 */
export function ScrollCue() {
  const { t } = useTranslation();
  const { scrollY, scrollToSection, getSectionNode } = useScroll();
  const [isAtTop, setIsAtTop] = useState(true);
  const [placedTop, setPlacedTop] = useState<number | null>(null);
  const latestScroll = useRef(0);

  useEffect(() => {
    const listener = scrollY.addListener(({ value }) => {
      latestScroll.current = value;
      setIsAtTop(value <= HIDE_AFTER);
    });
    return () => scrollY.removeListener(listener);
  }, [scrollY]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const measure = () => {
      const section = getSectionNode('about') as unknown as HTMLElement | null;
      const heading = section?.querySelector?.<HTMLElement>('[role="heading"]') ?? null;
      setPlacedTop(placeClearOfHeading(heading, latestScroll.current));
    };
    measure();
    const timers = REMEASURE_AFTER.map((delay) => setTimeout(measure, delay));
    // The page lays itself out again after a resize (rotation, browser bars): measure once it has.
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measure, 250);
    };
    window.addEventListener('resize', onResize);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [getSectionNode]);

  if (!isAtTop) {
    return null;
  }

  // Moved next to the heading, the arrow scrolls with the page (by the few pixels it stays visible).
  const position: ViewStyle =
    placedTop === null
      ? ({ bottom: Platform.OS === 'web' ? `calc(${BOTTOM_GAP}px + env(safe-area-inset-bottom))` : BOTTOM_GAP } as ViewStyle)
      : { top: placedTop, transform: [{ translateY: Animated.multiply(scrollY, -1) as unknown as number }] };

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: Platform.OS === 'web' ? 'fixed' : 'absolute',
          left: 0,
          right: 0,
          alignItems: 'center',
          zIndex: 80,
        } as ViewStyle,
        position,
      ]}
    >
      {/* The bounce is a CSS animation, which the page's reduced-motion rule turns off. */}
      <View style={styles.bounce}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('hero.scrollDown')}
          onPress={() => scrollToSection('about')}
          hitSlop={8}
          style={{
            width: SIZE,
            height: SIZE,
            borderRadius: SIZE / 2,
            borderWidth: 2.5,
            borderColor: colors.black,
            backgroundColor: colors.white,
            boxShadow: `2px 3px 0px 0px ${colors.black}`,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Path d="M6 9.5l6 6 6-6" stroke={colors.black} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
      </View>
    </Animated.View>
  );
}
