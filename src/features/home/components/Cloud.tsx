import type { ImageSource } from 'expo-image';
import type { PropsWithChildren } from 'react';
import { Image } from 'expo-image';
import { Animated, useWindowDimensions } from 'react-native';

import { useFadeIn } from '@/components/ui/Decor';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useScroll } from '@/providers/ScrollProvider';
import { placeAt, type Placement } from '@/utils/layout';

/** Horizontal drift (px) over the cloud's pass through the viewport. */
const DRIFT = 100;

interface CloudProps extends Placement {
  source: ImageSource | number;
  /** Fade-in delay (ms) in the hero intro. */
  introDelay: number;
}

/**
 * Hero cloud. It drifts 100px outwards (left clouds left, right clouds right),
 * scrubbed with the scroll from the moment its top enters the viewport until
 * its bottom leaves it — GSAP ScrollTrigger `start: "top bottom"`, `scrub`.
 */
export function Cloud({ source, introDelay, children, ...placement }: PropsWithChildren<CloudProps>) {
  const { rem } = useBreakpoint();
  const { height: viewportHeight } = useWindowDimensions();
  const { scrollY } = useScroll();
  const opacity = useFadeIn(introDelay);

  const top = placement.y * rem;
  const height = (placement.h ?? placement.w) * rem;
  const start = top - viewportHeight;
  const end = top + height;
  const direction = placement.x + placement.w / 2 < 0 ? -1 : 1;
  const translateX = scrollY.interpolate({
    inputRange: [start, end],
    outputRange: [0, direction * DRIFT],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View style={[placeAt(rem, placement), { pointerEvents: 'none', opacity, transform: [{ translateX }] }]}>
      <Image accessibilityLabel="" source={source} contentFit="contain" style={{ width: '100%', height: '100%' }} />
      {/* Anything riding inside the cloud (it fades and drifts with it). */}
      {children}
    </Animated.View>
  );
}
