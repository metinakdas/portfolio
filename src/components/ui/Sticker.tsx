import { useMemo } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { placeAt, type Placement, UNSELECTABLE } from '@/utils/layout';

import { AppText } from './AppText';
import { Wiggle, type WiggleMode } from './Decor';

/** Drawing box of the sticker artwork; the text sits on top of it. */
const BOX = { width: 240, height: 130 } as const;

type SparkleSide = 'left' | 'right' | 'both' | 'none';

export interface StickerProps extends Placement {
  text: string;
  /** Colour of the offset ellipse peeking out behind the sticker. */
  accent?: string;
  /** Rotation of the whole sticker, in degrees. */
  tilt?: number;
  /** Which way the coloured shadow is pushed. */
  shadow?: 'left' | 'right';
  sparkles?: SparkleSide;
  /** Font size as a share of the sticker height. */
  fontScale?: number;
  wiggle?: WiggleMode;
  zIndex?: number;
  style?: StyleProp<ViewStyle>;
}

/** Four-pointed sparkle centred on (cx, cy). */
const sparklePath = (cx: number, cy: number, r: number) => {
  const k = r * 0.22;
  return [
    `M${cx},${cy - r}`,
    `C${cx + k},${cy - k} ${cx + k},${cy - k} ${cx + r},${cy}`,
    `C${cx + k},${cy + k} ${cx + k},${cy + k} ${cx},${cy + r}`,
    `C${cx - k},${cy + k} ${cx - k},${cy + k} ${cx - r},${cy}`,
    `C${cx - k},${cy - k} ${cx - k},${cy - k} ${cx},${cy - r}Z`,
  ].join(' ');
};

const SPARKLES: Record<SparkleSide, readonly { x: number; y: number; r: number }[]> = {
  left: [{ x: 22, y: 92, r: 20 }],
  right: [{ x: 216, y: 30, r: 18 }],
  both: [
    { x: 22, y: 92, r: 20 },
    { x: 216, y: 30, r: 16 },
  ],
  none: [],
};

export interface StickerArtProps {
  text: string;
  /** Text size in px. */
  fontSize: number;
  accent?: string;
  tilt?: number;
  shadow?: 'left' | 'right';
  sparkles?: SparkleSide;
}

/** The sticker drawing; fills its parent, which should have a 240:130 ratio. */
export function StickerArt({ text, fontSize, accent = colors.orange, tilt = -8, shadow = 'left', sparkles = 'both' }: StickerArtProps) {
  const shadowShift = shadow === 'left' ? -9 : 9;
  const art = useMemo(
    () => (
      <Svg width="100%" height="100%" viewBox={`0 0 ${BOX.width} ${BOX.height}`}>
        <G transform={`rotate(${tilt} ${BOX.width / 2} ${BOX.height / 2})`}>
          <Ellipse cx={120 + shadowShift} cy={71} rx={102} ry={45} fill={accent} stroke={colors.black} strokeWidth={4} />
          <Ellipse cx={120} cy={62} rx={102} ry={45} fill={colors.white} stroke={colors.black} strokeWidth={5} />
        </G>
        {SPARKLES[sparkles].map((spark) => (
          <Path
            key={`${spark.x}-${spark.y}`}
            d={sparklePath(spark.x, spark.y, spark.r)}
            fill={colors.limeSoft}
            stroke={colors.black}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        ))}
      </Svg>
    ),
    [accent, shadowShift, sparkles, tilt],
  );

  return (
    <View style={[{ width: '100%', height: '100%' }, UNSELECTABLE]} accessible={false}>
      {art}
      <View
        style={{
          position: 'absolute',
          left: '14%',
          right: '14%',
          top: '10%',
          bottom: '20%',
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ rotate: `${tilt}deg` }],
        }}
      >
        <AppText
          style={{
            fontFamily: fonts.display,
            fontSize,
            lineHeight: fontSize * 1.02,
            letterSpacing: 0,
            color: colors.black,
            textAlign: 'center',
          }}
        >
          {text}
        </AppText>
      </View>
    </View>
  );
}

/**
 * Oval speech sticker (white ellipse, coloured offset shadow, lime sparkles)
 * drawn in code, so its text comes from the locale files.
 */
export function Sticker({ fontScale = 0.2, wiggle, zIndex, style, text, accent, tilt, shadow, sparkles, ...placement }: StickerProps) {
  const { rem } = useBreakpoint();
  const height = placement.h ?? placement.w * (BOX.height / BOX.width);
  const frame: StyleProp<ViewStyle> = [placeAt(rem, { ...placement, h: height }), { pointerEvents: 'none' }, zIndex !== undefined && { zIndex }, style];
  const content = (
    <StickerArt text={text} fontSize={height * rem * fontScale} accent={accent} tilt={tilt} shadow={shadow} sparkles={sparkles} />
  );

  return wiggle ? (
    <Wiggle mode={wiggle} style={frame}>
      {content}
    </Wiggle>
  ) : (
    <View style={frame}>{content}</View>
  );
}

/** Small looping "soon" sticker hung on links and buttons; `width` in rem. */
export function SoonSticker({ text, width, style }: { text: string; width: number; style?: StyleProp<ViewStyle> }) {
  const { rem } = useBreakpoint();
  const height = width * (BOX.height / BOX.width);
  return (
    <Wiggle mode="loop" style={[{ position: 'absolute', width: width * rem, height: height * rem, pointerEvents: 'none' }, style]}>
      <StickerArt text={text} fontSize={height * rem * 0.3} accent={colors.orange} tilt={-12} sparkles="both" />
    </Wiggle>
  );
}
