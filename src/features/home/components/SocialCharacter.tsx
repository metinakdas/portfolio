import { Image } from 'expo-image';
import { useEffect, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { useGroupReady } from '@/components/ui/Skeleton';
import { colors } from '@/constants/theme';
import { SOCIAL_LINKS, type SocialLinkId } from '@/constants/links';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useOnScreen } from '@/hooks/useOnScreen';
import { ease } from '@/utils/easing';
import { placeAt } from '@/utils/layout';
import { linkProps } from '@/utils/openLink';

export interface SocialCharacterProps {
  id: SocialLinkId;
  /** The character drawing; fills the box. */
  art: ReactNode;
  /** Top-left corner and height of the figure (rem); its width follows `aspect`. */
  box: { x: number; y: number; h: number };
  /** Width / height of the artwork. */
  aspect: number;
  /** Centre of the head, as a share of the figure's width: the speech bubble rises from there. */
  headX: number;
  zIndex?: number;
  /** Seconds per bubble float cycle; slightly different per figure so they don't move in sync. */
  float?: number;
  /** Which side of the head the bubble rises on. */
  bubbleSide?: 'left' | 'right';
  /** How far the bubble rises above the top of the figure, in bubble heights (negative: beside the head). */
  bubbleRise?: number;
  /** What a press does instead of opening the profile link (the figure is then a button, not a link). */
  onPress?: () => void;
}

/** The bubble is this share of the figure's height. */
const BUBBLE_SIZE = 0.24;

/*
 * Web floats the bubble with CSS keyframes (no React work per frame). React
 * Native Web only builds @keyframes from StyleSheet.create, hence the sheet.
 */
const webFloat = StyleSheet.create({
  bubble: {
    animationKeyframes: { '0%': { transform: 'translateY(0%) rotate(-3deg)' }, '100%': { transform: 'translateY(-10%) rotate(3deg)' } },
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    animationDirection: 'alternate',
  },
} as unknown as Record<'bubble', ViewStyle>);

/** Hand-drawn speech bubble with its tail pointing down at the head (down-left, or down-right when mirrored). */
function SpeechBubble({ id, isMirrored, isHovered }: { id: SocialLinkId; isMirrored: boolean; isHovered: boolean }) {
  return (
    <View style={{ width: '100%', height: '100%' }}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" style={[StyleSheet.absoluteFill, isMirrored && { transform: [{ scaleX: -1 }] }]}>
        <Path
          d="M50 6 C76 5 94 22 93 45 C92 68 74 82 52 82 C45 82 39 81 34 79 L14 94 L21 72 C11 64 6 54 7 43 C9 21 26 7 50 6 Z"
          fill={isHovered ? colors.lime : colors.white}
          stroke={colors.black}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <Path d="M24 30 C28 22 35 17 44 15" stroke={colors.black} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      </Svg>
      <Image
        accessibilityLabel=""
        source={images.social[id]}
        contentFit="contain"
        style={{ position: 'absolute', left: '28%', top: '20%', width: '44%', height: '44%' }}
      />
    </View>
  );
}

/**
 * A character with a speech bubble holding a social icon; the figure and the
 * bubble link to the profile. The bubble floats while idle; on hover it turns
 * lime and the figure stretches up a little.
 */
export function SocialCharacter({ id, art, box, aspect, headX, zIndex, float = 1.6, bubbleSide = 'right', bubbleRise = 0.95, onPress }: SocialCharacterProps) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const [bob] = useState(() => new Animated.Value(0));
  const [lift] = useState(() => new Animated.Value(0));
  const [isHovered, setIsHovered] = useState(false);
  const { ref, isOnScreen } = useOnScreen<ComponentRef<typeof Pressable>>();
  const isWeb = Platform.OS === 'web';
  const isGroupReady = useGroupReady();

  useEffect(() => {
    if (!isOnScreen || isWeb) {
      return;
    }
    const half = float * 1000;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: half, easing: ease.power1InOut, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: half, easing: ease.power1InOut, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob, float, isOnScreen, isWeb]);

  const handleHover = (isHovered: boolean) => {
    setIsHovered(isHovered);
    Animated.spring(lift, { toValue: isHovered ? 1 : 0, friction: 4, tension: 120, useNativeDriver: false }).start();
  };

  const width = box.h * aspect;
  const bubble = box.h * BUBBLE_SIZE;
  const bubbleStyle: ViewStyle = {
    position: 'absolute',
    left: (bubbleSide === 'right' ? headX * width + bubble * 0.05 : headX * width - bubble * 1.05) * rem,
    top: -bubble * bubbleRise * rem,
    width: bubble * rem,
    height: bubble * rem,
    transformOrigin: bubbleSide === 'right' ? '20% 90%' : '80% 90%',
  };

  return (
    <Pressable
      ref={ref}
      accessibilityLabel={t(`social.${id}`)}
      {...(onPress ? { accessibilityRole: 'button' as const, onPress } : linkProps(SOCIAL_LINKS[id]))}
      onHoverIn={() => handleHover(true)}
      onHoverOut={() => handleHover(false)}
      // Inside a LoadGroup (the bench) the figure and its bubble wait for the rest of the scene.
      style={[placeAt(rem, { ...box, w: width }), { zIndex, cursor: 'pointer', opacity: isGroupReady ? 1 : 0 } as ViewStyle]}
    >
      <Animated.View
        style={{
          width: '100%',
          height: '100%',
          transformOrigin: 'bottom',
          transform: [
            { scaleY: lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) },
            { scaleX: lift.interpolate({ inputRange: [0, 1], outputRange: [1, 0.985] }) },
          ],
        }}
      >
        {art}
      </Animated.View>
      {isWeb ? (
        <View style={[bubbleStyle, webFloat.bubble, { animationDuration: `${float}s`, animationPlayState: isOnScreen ? 'running' : 'paused' } as ViewStyle]}>
          <SpeechBubble id={id} isMirrored={bubbleSide === 'left'} isHovered={isHovered} />
        </View>
      ) : (
        <Animated.View
          style={[
            bubbleStyle,
            {
              transform: [
                { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -bubble * 0.1 * rem] }) },
                { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '3deg'] }) },
              ],
            },
          ]}
        >
          <SpeechBubble id={id} isMirrored={bubbleSide === 'left'} isHovered={isHovered} />
        </Animated.View>
      )}
    </Pressable>
  );
}
