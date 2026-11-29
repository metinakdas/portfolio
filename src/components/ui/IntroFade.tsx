import type { PropsWithChildren } from 'react';
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native';

import { useFadeIn } from './Decor';

interface IntroFadeProps {
  /** Milliseconds after mount before fading in. */
  delay: number;
  /** Fade duration in ms. */
  duration?: number;
  /** Also rise this many px while fading in. */
  rise?: number;
  style?: StyleProp<ViewStyle>;
  /** Shown from the first frame, with no fade: for things the visitor must be able to use at once. */
  instant?: boolean;
}

/** Fades its content in once after the page loads (the hero intro timeline). */
export function IntroFade({ delay, duration = 500, rise = 0, style, instant = false, children }: PropsWithChildren<IntroFadeProps>) {
  const opacity = useFadeIn(delay, !instant, duration);
  const translateY = opacity.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] });

  if (instant) {
    return <View style={style}>{children}</View>;
  }

  return <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}
