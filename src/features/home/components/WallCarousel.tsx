import { Image } from 'expo-image';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { images } from '@/assets/images';
import { colors } from '@/constants/theme';
import type { WallFrame } from '@/data/wall';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { ease } from '@/utils/easing';
import { placeAt } from '@/utils/layout';

import { FrameArt, posterFontScale } from './wall/FrameArt';
import { ThoughtBubble, WallLabel } from './wall/WallTags';

/** Slides are 22rem squares. */
const SLIDE_SIZE = 22;
/** The frame inside a slide (rem from the slide's top-left). */
const SLIDE_FRAME = { x: 4.5, y: 0.6, w: 13, h: 19.5 } as const;

interface WallCarouselProps {
  frames: readonly WallFrame[];
  x: number;
  y: number;
  accessibilityLabel: string;
}

function Slide({ frame, isActive }: { frame: WallFrame; isActive: boolean }) {
  const { rem } = useBreakpoint();
  const [opacity] = useState(() => new Animated.Value(0));

  // The active slide's thought bubble fades in over 1s (and out when leaving).
  useEffect(() => {
    Animated.timing(opacity, { toValue: isActive ? 1 : 0, duration: 1000, easing: ease.power2Out, useNativeDriver: false }).start();
  }, [isActive, opacity]);

  return (
    <View style={{ width: SLIDE_SIZE * rem, height: SLIDE_SIZE * rem }}>
      <View style={{ position: 'absolute', left: SLIDE_FRAME.x * rem, top: SLIDE_FRAME.y * rem, width: SLIDE_FRAME.w * rem, height: SLIDE_FRAME.h * rem }}>
        <FrameArt frame={frame} fontSize={SLIDE_FRAME.w * rem * posterFontScale(frame.poster)} />
      </View>
      <WallLabel frame={frame} style={{ position: 'absolute', left: 5 * rem, right: 5 * rem, top: 16.6 * rem }} />
      <Animated.View style={{ position: 'absolute', left: 9.5 * rem, width: 12 * rem, top: 2.2 * rem, opacity }}>
        <ThoughtBubble frame={frame} />
      </Animated.View>
    </View>
  );
}

/** Swipeable carousel of wall frames with round bullets (mobile about sections). */
export function WallCarousel({ frames, x, y, accessibilityLabel }: WallCarouselProps) {
  const { rem } = useBreakpoint();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const slideWidth = SLIDE_SIZE * rem;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActiveIndex(Math.round(event.nativeEvent.contentOffset.x / slideWidth));
  };

  return (
    <View style={placeAt(rem, { x, y, w: SLIDE_SIZE })} accessibilityLabel={accessibilityLabel}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        style={{ width: slideWidth, height: slideWidth }}
      >
        {frames.map((frame, index) => (
          <Slide key={frame.id} frame={frame} isActive={index === activeIndex} />
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 1.12 * rem, marginTop: 0.5 * rem }}>
        {frames.map((frame, index) => (
          <Pressable
            key={frame.id}
            accessibilityRole="button"
            accessibilityLabel={`${index + 1} / ${frames.length}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            // The dot is 10 px; the touch area is larger.
            hitSlop={12}
            onPress={() => scrollRef.current?.scrollTo({ x: index * slideWidth, animated: true })}
            style={{
              width: 0.63 * rem,
              height: 0.63 * rem,
              borderRadius: 0.63 * rem,
              borderWidth: 1,
              borderColor: colors.black,
              backgroundColor: colors.white,
              overflow: 'hidden',
            }}
          >
            {index === activeIndex && <Image accessibilityLabel="" source={images.ui.bulletActive} style={{ width: '100%', height: '100%' }} />}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
