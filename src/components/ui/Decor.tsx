import { Image, type ImageContentFit, type ImageSource } from 'expo-image';
import { useEffect, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Platform, View, type ImageStyle, type StyleProp, type ViewStyle } from 'react-native';

import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { useOnScreen } from '@/hooks/useOnScreen';
import { ease } from '@/utils/easing';
import { placeAt, type Placement } from '@/utils/layout';

import { useRevealScope } from './RevealScope';
import { useLoadMember } from './Skeleton';

export type WiggleMode = 'loop' | 'once';

export interface DecorProps extends Placement {
  /** Called once the picture has loaded or failed (it is then fetched right away, not when scrolled near). */
  onSettled?: () => void;
  source: ImageSource | number;
  contentFit?: ImageContentFit;
  zIndex?: number;
  style?: StyleProp<ImageStyle>;
  /** Shakes (forever, or once when scrolled into view). */
  wiggle?: WiggleMode;
  /** Fades in after the heading of the surrounding RevealScope (stagger index). */
  reveal?: number;
  /** Fades in this many ms after the page loads (hero intro). */
  introDelay?: number;
}

/** Rotation keyframes (degrees) of the shake, 0.2s each. */
const WIGGLE_STEPS = [-6, 6, -4, 4, 0];

/**
 * The endless shake as CSS keyframes (web): the browser runs it by itself,
 * while the JS-driven version re-renders its component on every frame.
 */
const CSS_WIGGLE = {
  animationKeyframes: Object.fromEntries([
    ['0%', { transform: 'rotate(0deg)' }],
    ...WIGGLE_STEPS.map((degrees, index) => [`${((index + 1) * 100) / WIGGLE_STEPS.length}%`, { transform: `rotate(${degrees}deg)` }]),
  ]),
  animationDuration: `${WIGGLE_STEPS.length * 200}ms`,
  animationTimingFunction: 'ease-in-out',
  animationIterationCount: 'infinite',
} as unknown as ViewStyle;

const wiggleAnimation = (rotation: Animated.Value) =>
  Animated.sequence(
    WIGGLE_STEPS.map((toValue) =>
      Animated.timing(rotation, { toValue, duration: 200, easing: ease.power1InOut, useNativeDriver: false }),
    ),
  );

/** Shake animation; returns the rotation value to bind. */
export const useWiggle = (mode: WiggleMode | undefined, isTriggered: boolean) => {
  const [rotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!mode || !isTriggered) {
      return;
    }
    const animation = mode === 'loop' ? Animated.loop(wiggleAnimation(rotation)) : wiggleAnimation(rotation);
    animation.start();
    return () => animation.stop();
  }, [isTriggered, mode, rotation]);

  return rotation.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });
};

/** Wraps anything in the shake animation. */
export function Wiggle({ mode, style, children }: { mode: WiggleMode; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const { ref, isInView } = useInView<ComponentRef<typeof View>>(0.8);
  const { ref: screenRef, isOnScreen } = useOnScreen<ComponentRef<typeof View>>();
  const isCssLoop = mode === 'loop' && Platform.OS === 'web';
  const rotate = useWiggle(isCssLoop ? undefined : mode, mode === 'loop' ? isOnScreen : isInView);
  const setRefs = (node: ComponentRef<typeof View> | null) => {
    ref.current = node;
    screenRef.current = node;
  };
  if (isCssLoop) {
    return (
      <View ref={setRefs} style={[style, CSS_WIGGLE]}>
        {children}
      </View>
    );
  }
  return (
    <Animated.View ref={setRefs} style={[style, { transform: [{ rotate }] }]}>
      {children}
    </Animated.View>
  );
}

/** Opacity that runs 0 → 1 on mount (after `delay`) or when `when` turns true. */
export const useFadeIn = (delay: number | undefined, when = true, duration = 500) => {
  const [opacity] = useState(() => new Animated.Value(delay === undefined ? 1 : 0));

  useEffect(() => {
    if (delay === undefined || !when) {
      return;
    }
    const animation = Animated.timing(opacity, { toValue: 1, duration, delay, easing: ease.power2Out, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [delay, duration, opacity, when]);

  return opacity;
};

/** A decorative image placed with rem coordinates. */
export function Decor({ source, contentFit = 'contain', zIndex, style, wiggle, reveal, introDelay, onSettled, ...placement }: DecorProps) {
  const { rem } = useBreakpoint();
  const scope = useRevealScope();
  const { ref, isInView } = useInView<ComponentRef<typeof View>>(0.8);
  const rotate = useWiggle(wiggle, wiggle === 'loop' || isInView);
  const revealDelay = reveal === undefined ? introDelay : 350 + reveal * 100;
  const opacity = useFadeIn(revealDelay, reveal === undefined ? true : Boolean(scope?.isRevealed));

  const position = [placeAt(rem, { ...placement, h: placement.h ?? placement.w }), zIndex !== undefined && { zIndex }];
  const image = (fill: boolean) => (
    <Image
      accessibilityLabel=""
      source={source}
      contentFit={contentFit}
      accessible={false}
      loading={onSettled ? 'eager' : undefined}
      onLoad={onSettled}
      onError={onSettled}
      style={fill ? [{ width: '100%', height: '100%' }, style] : [...position, { pointerEvents: 'none' }, style]}
    />
  );

  if (!wiggle && revealDelay === undefined) {
    return image(false);
  }

  return (
    <Animated.View ref={ref} style={[...position, { pointerEvents: 'none', opacity, transform: [{ rotate }] }]}>
      {image(true)}
    </Animated.View>
  );
}

/** A Decor that belongs to the surrounding LoadGroup: the group waits for its picture. */
export function GroupDecor(props: DecorProps) {
  const { settle } = useLoadMember();
  return <Decor {...props} onSettled={settle} />;
}
