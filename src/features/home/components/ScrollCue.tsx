import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/constants/theme';
import { useScroll } from '@/providers/ScrollProvider';

/** Hidden once the page is scrolled further than this (px); back at the top it shows again. */
const HIDE_AFTER = 40;
/** Distance from the bottom of the screen (px), above the phone's safe area. */
const BOTTOM_GAP = 20;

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
 * Phones: a round arrow at the bottom of the first screen, saying there is more
 * below (the rooftop scene ends past the fold). A tap goes to the first section;
 * it hides while the page is scrolled and comes back at the top.
 */
export function ScrollCue() {
  const { t } = useTranslation();
  const { scrollY, scrollToSection } = useScroll();
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    const listener = scrollY.addListener(({ value }) => setIsAtTop(value <= HIDE_AFTER));
    return () => scrollY.removeListener(listener);
  }, [scrollY]);

  if (!isAtTop) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={
        {
          position: Platform.OS === 'web' ? 'fixed' : 'absolute',
          left: 0,
          right: 0,
          bottom: Platform.OS === 'web' ? `calc(${BOTTOM_GAP}px + env(safe-area-inset-bottom))` : BOTTOM_GAP,
          alignItems: 'center',
          zIndex: 80,
        } as ViewStyle
      }
    >
      {/* The bounce is a CSS animation, which the page's reduced-motion rule turns off. */}
      <View style={styles.bounce}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('hero.scrollDown')}
          onPress={() => scrollToSection('about')}
          hitSlop={8}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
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
    </View>
  );
}
