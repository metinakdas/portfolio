import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, useWindowDimensions, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useScroll } from '@/providers/ScrollProvider';

/** Shown once the page is scrolled further than this share of the screen height. */
const SHOW_AFTER = 0.8;
const SIZE = { phone: 44, wide: 52 } as const;
const EDGE = { phone: 16, wide: 28 } as const;

/**
 * A round arrow in the bottom-right corner that takes the visitor back to the top
 * of the page. It slides in once the first screen is left behind and goes away at
 * the top. Same look as the phone's scroll cue (white disc, black outline, offset
 * shadow); on hover it turns lime and lifts a little, like the site's buttons.
 */
export function BackToTop() {
  const { t } = useTranslation();
  const { scrollY, scrollToTop } = useScroll();
  const { height } = useWindowDimensions();
  const { isMobile } = useBreakpoint();
  const [isShown, setIsShown] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [appear] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const listener = scrollY.addListener(({ value }) => setIsShown(value > height * SHOW_AFTER));
    return () => scrollY.removeListener(listener);
  }, [scrollY, height]);

  useEffect(() => {
    Animated.timing(appear, { toValue: isShown ? 1 : 0, duration: 220, useNativeDriver: false }).start();
  }, [appear, isShown]);

  const size = isMobile ? SIZE.phone : SIZE.wide;
  const edge = isMobile ? EDGE.phone : EDGE.wide;

  return (
    <Animated.View
      pointerEvents={isShown ? 'box-none' : 'none'}
      aria-hidden={!isShown}
      style={[
        {
          position: Platform.OS === 'web' ? 'fixed' : 'absolute',
          right: edge,
          bottom: Platform.OS === 'web' ? `calc(${edge}px + env(safe-area-inset-bottom))` : edge,
          zIndex: 60,
        } as ViewStyle,
        { opacity: appear, transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.backToTop')}
        // Out of the Tab order while hidden.
        {...({ tabIndex: isShown ? 0 : -1 } as object)}
        onPress={scrollToTop}
        onHoverIn={() => setIsHovered(true)}
        onHoverOut={() => setIsHovered(false)}
        hitSlop={8}
        style={({ pressed }) => {
          const lift = pressed ? 1 : isHovered ? -2 : 0;
          const shadow = pressed ? '0px 0px' : isHovered ? '3px 5px' : '2px 3px';
          return {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 2.5,
            borderColor: colors.black,
            backgroundColor: isHovered ? colors.limeSoft : colors.white,
            boxShadow: `${shadow} 0px 0px ${colors.black}`,
            transform: [{ translateY: lift }],
            transitionProperty: 'background-color, box-shadow, transform',
            transitionDuration: '150ms',
            alignItems: 'center',
            justifyContent: 'center',
          } as ViewStyle;
        }}
      >
        <Svg width={size * 0.46} height={size * 0.46} viewBox="0 0 24 24" fill="none">
          <Path d="M12 19V6M6 11.5l6-6 6 6" stroke={colors.black} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Pressable>
    </Animated.View>
  );
}
