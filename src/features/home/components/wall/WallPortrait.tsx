import { useEffect, useState } from 'react';
import { Animated, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';

import type { WallFrame } from '@/data/wall';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { ease } from '@/utils/easing';
import { placeAt } from '@/utils/layout';

import { THOUGHT_TIMING, useThoughtCycle } from '../ThoughtCycle';
import { FrameArt, posterFontScale } from './FrameArt';
import { ThoughtBubble, WallLabel } from './WallTags';

/** A hanging frame with its name tag and a thought bubble driven by the shared cycle (desktop). */
export function WallPortrait({ frame }: { frame: WallFrame }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const cycle = useThoughtCycle();
  const [opacity] = useState(() => new Animated.Value(0));
  const isActive = cycle?.activeId === frame.id;
  const mode = cycle?.mode;

  useEffect(() => {
    if (isActive) {
      const duration = mode === 'hover' ? THOUGHT_TIMING.hoverFadeIn : THOUGHT_TIMING.fadeIn;
      Animated.timing(opacity, { toValue: 1, duration, easing: ease.power2InOut, useNativeDriver: false }).start();
    } else if (mode === 'hover') {
      // Leaving a hovered frame hides its bubble at once.
      opacity.stopAnimation();
      opacity.setValue(0);
    } else {
      Animated.timing(opacity, { toValue: 0, duration: THOUGHT_TIMING.fadeOut, easing: ease.power2InOut, useNativeDriver: false }).start();
    }
  }, [isActive, mode, opacity]);

  return (
    <>
      <Pressable
        accessibilityRole="image"
        // Not a Tab stop: it only shows a thought bubble on hover or tap (screen readers still get its name).
        {...({ tabIndex: -1, dataSet: { cursor: 'pointer' } } as object)}
        accessibilityLabel={t(`wall.${frame.id}.title`)}
        onHoverIn={() => cycle?.hoverIn(frame.id)}
        onHoverOut={() => cycle?.hoverOut()}
        onPress={() => (isActive ? cycle?.hoverOut() : cycle?.hoverIn(frame.id))}
        style={placeAt(rem, frame.frame)}
      >
        <FrameArt frame={frame} fontSize={frame.frame.w * rem * posterFontScale(frame.poster)} />
      </Pressable>
      <WallLabel frame={frame} style={placeAt(rem, frame.label)} />
      <Animated.View style={[placeAt(rem, frame.thought), { opacity, zIndex: 2, pointerEvents: 'none' }]}>
        <ThoughtBubble frame={frame} />
      </Animated.View>
    </>
  );
}
