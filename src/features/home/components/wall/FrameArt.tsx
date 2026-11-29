import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { colors, fonts } from '@/constants/theme';
import type { WallFrame } from '@/data/wall';
import { LoadableImage } from '@/components/ui/Skeleton';

/** Drawing box of a hanging frame (2:3, like the frame placements). */
const BOX = { width: 100, height: 150 } as const;
/** Frame body inside the box (the nail and strings sit above it). */
const BODY = { x: 5, y: 40, w: 90, h: 106 } as const;
const INSET = 7;

/** Small deterministic PRNG so every frame keeps its own wobble between renders. */
const random = (seed: number) => {
  let state = seed % 2147483647 || 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
};

/** Hand-drawn looking rectangle: each side is a slightly bent stroke. */
const roughRect = (x: number, y: number, w: number, h: number, next: () => number, wobble: number) => {
  const j = () => (next() - 0.5) * wobble;
  const corners = [
    [x + j(), y + j()],
    [x + w + j(), y + j()],
    [x + w + j(), y + h + j()],
    [x + j(), y + h + j()],
  ];
  const sides = corners.map(([sx, sy], index) => {
    const [ex, ey] = corners[(index + 1) % 4] ?? corners[0]!;
    const mx = (sx! + ex!) / 2 + j() * 1.4;
    const my = (sy! + ey!) / 2 + j() * 1.4;
    return `Q${mx.toFixed(2)},${my.toFixed(2)} ${ex!.toFixed(2)},${ey!.toFixed(2)}`;
  });
  return `M${corners[0]![0]!.toFixed(2)},${corners[0]![1]!.toFixed(2)} ${sides.join(' ')}`;
};

const seedOf = (id: string) => Array.from(id).reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7);

/**
 * A framed poster hanging on a nail, drawn in code: wobbly double border,
 * strings, a crack in the wall plaster and a big word on coloured paper.
 * Fills its parent (which should have a 2:3 ratio); `fontSize` is in px.
 */
export function FrameArt({ frame, fontSize }: { frame: WallFrame; fontSize: number }) {
  const frameWidth = fontSize / posterFontScale(frame.poster);
  const captionSize = Math.min(frameWidth * 0.072, (frameWidth * 0.68) / ((frame.caption?.length ?? 1) * 0.82));
  const paths = useMemo(() => {
    const next = random(seedOf(frame.id));
    const outer = roughRect(BODY.x, BODY.y, BODY.w, BODY.h, next, 2.4);
    const inner = roughRect(BODY.x + INSET, BODY.y + INSET, BODY.w - INSET * 2, BODY.h - INSET * 2, next, 2);
    const crackY = 8 + next() * 3;
    const crack = `M${28 + next() * 4},${crackY + 4} l5,-4 l3,3 l5,-5 l4,4 M${58 + next() * 3},${crackY} l4,4 l4,-3 l3,4 l5,-5`;
    const tick = `M${BODY.x + BODY.w - 15},${BODY.y + BODY.h - 4} l8,-1 M${BODY.x + 2.5},${BODY.y + 20 + next() * 20} l0.4,9`;
    return { outer, inner, crack, tick };
  }, [frame.id]);

  return (
    <View style={{ width: '100%', height: '100%' }} accessible={false}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${BOX.width} ${BOX.height}`}>
        <Path d={paths.crack} stroke={colors.black} strokeWidth={1.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d={`M50,14 L${BODY.x + 12},${BODY.y + 2} M50,14 L${BODY.x + BODY.w - 12},${BODY.y + 2}`} stroke={colors.black} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        <Path d={paths.outer} fill={colors.white} stroke={colors.black} strokeWidth={2.2} strokeLinejoin="round" />
        <Path d={paths.inner} fill={frame.paper} stroke={colors.black} strokeWidth={1.7} strokeLinejoin="round" />
        <Path d={paths.tick} stroke={colors.black} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        <Circle cx={50} cy={14} r={2.6} fill={colors.black} />
      </Svg>
      <View
        style={{
          position: 'absolute',
          left: `${((BODY.x + INSET) / BOX.width) * 100}%`,
          right: `${((BOX.width - BODY.x - BODY.w + INSET) / BOX.width) * 100}%`,
          top: `${((BODY.y + INSET) / BOX.height) * 100}%`,
          bottom: `${((BOX.height - BODY.y - BODY.h + INSET) / BOX.height) * 100}%`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {frame.photo ? (
          <LoadableImage accessibilityLabel="" source={frame.photo} contentFit="cover" contentPosition="top" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        ) : null}
        {frame.photo ? null : (
        <AppText
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ userSelect: 'none', fontFamily: fonts.display, fontSize, lineHeight: fontSize * 1.1, letterSpacing: 0, color: colors.black, textAlign: 'center' }}
        >
          {frame.poster}
        </AppText>
        )}
        {frame.caption && !frame.photo ? (
          <AppText style={{ fontFamily: fonts.bold, fontSize: captionSize, letterSpacing: captionSize * 0.15, color: colors.black, marginTop: captionSize * 0.25 }}>
            {frame.caption}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

/** Font size (as a share of the frame width) that fits the poster text. */
export const posterFontScale = (poster: string) =>
  poster.length <= 2 ? 0.36 : poster.length === 3 ? 0.27 : poster.length === 4 ? 0.21 : poster.length === 5 ? 0.17 : 0.145;
