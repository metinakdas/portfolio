import { useState } from 'react';
import { Animated, Pressable } from 'react-native';
import Svg, { Circle, G, Rect, Text as SvgText } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { GroupDecor } from '@/components/ui/Decor';
import { ScreenReaderText } from '@/components/ui/ScreenReaderText';
import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { usePopup } from '@/providers/PopupProvider';
import { ease } from '@/utils/easing';
import { placeAt } from '@/utils/layout';
import { LoadableImage, useGroupReady } from '@/components/ui/Skeleton';

import { SocialCharacter, type SocialCharacterProps } from './SocialCharacter';

/*
 * Every position below is in bench widths, measured from the bench's top-left
 * corner, so desktop and mobile share one composition. Landmarks of the bench
 * artwork: backrest top 0, seat front edge 0.365, back feet 0.48, front feet 0.582.
 */

/** The bench artwork's height / width. */
const BENCH_RATIO = 629 / 1080;

/** Stacking, back to front: letters behind the bench, the bench, the characters and letters in front of it. */
const Z = { behind: 9, bench: 11, seated: 12, standing: 13, front: 14 } as const;

interface BenchPeep extends Omit<SocialCharacterProps, 'box' | 'art'> {
  source: number;
  /** Left edge, feet line and height. */
  x: number;
  feet: number;
  h: number;
}

/**
 * The people at the bench (Open Peeps, see assets/images/contact/CREDITS.md),
 * all at one drawing scale: two sit on the seat, one stands behind the N.
 */
const BENCH_PEEPS: readonly BenchPeep[] = [
  { id: 'linkedin', source: images.contact.peepLinkedin, aspect: 1445 / 2263, headX: 0.25, x: 0.02, feet: 0.582, h: 0.671, zIndex: Z.seated, float: 1.5, bubbleSide: 'left' },
  { id: 'github', source: images.contact.peepGithub, aspect: 1329 / 2087, headX: 0.45, x: 0.47, feet: 0.365, h: 0.619, zIndex: Z.seated, float: 1.9 },
  { id: 'email', source: images.contact.peepEmail, aspect: 1094 / 2936, headX: 0.6, x: 0.96, feet: 0.6, h: 0.867, zIndex: Z.standing, float: 1.7 },
];

/** Titan One's cap height and the letters' outline and hard shadow, as shares of the font size. */
const CAP = 0.7;
const OUTLINE = 0.07;
const SHADOW = { dx: 0.045, dy: 0.05 } as const;

interface BenchLetter {
  /** Advance width (share of the font size, Titan One). */
  advance: number;
  /** Cap height (bench widths): the letters behind the bench are bigger, so enough of them shows over it. */
  cap: number;
  /** Centre of the foot and the baseline. */
  x: number;
  baseline: number;
  /** Stem height as a multiple of the cap height (only the hand-drawn İ stretches). */
  stretch?: number;
  tilt: number;
  /** Face colour while hovered (the face is white otherwise). */
  hover: string;
  zIndex: number;
  /** Googly eyes, like the letters of the hero title. */
  eyes?: boolean;
}

/**
 * M and N stand on the pavement in front of the bench; E, T and İ lean on the
 * wall behind it and peek over the backrest (the İ sits lower, so its dot lines
 * up with the tops of E and T). Indexed like the letters of `contact.benchName`.
 */
const BENCH_LETTERS: readonly BenchLetter[] = [
  { advance: 0.98, cap: 0.3, x: -0.19, baseline: 0.6, tilt: -5, hover: colors.lavenderSoft, zIndex: Z.front },
  { advance: 0.7, cap: 0.33, x: 0.22, baseline: 0.03, tilt: -4, hover: colors.peachSoft, zIndex: Z.behind },
  { advance: 0.7, cap: 0.33, x: 0.575, baseline: 0.03, tilt: 3, hover: colors.butterSoft, zIndex: Z.behind },
  // Its stem runs down to the ground behind the bench; the dot stays level with the tops of E and T.
  { advance: 0.42, cap: 0.33, x: 0.92, baseline: 0.48, stretch: 1.9, tilt: 2, hover: colors.limeSoft, zIndex: Z.behind },
  { advance: 0.86, cap: 0.3, x: 1.1, baseline: 0.61, tilt: 7, hover: colors.skySoft, zIndex: Z.front, eyes: true },
];

/** Space around a glyph (share of the font size) for its outline, shadow, tilt and the İ's dot. */
const PAD = { x: 0.16, top: 0.4, bottom: 0.12 } as const;

/** The dotted capital I is drawn by hand: the font's İ reads badly this big (slab feet, a squeezed dot). */
const DOTTED_I = 'İ';
const DOTTED_I_SHAPE = { stem: 0.27, radius: 0.07, dot: 0.13, gap: 0.07 } as const;

/**
 * One big letter in the site's sticker style: white face, thick black outline
 * and a hard black offset shadow (the characters around it carry the colour).
 */
function LetterArt({ glyph, letter, face }: { glyph: string; letter: BenchLetter; face: string }) {
  const width = letter.advance + PAD.x * 2;
  const stem = CAP * (letter.stretch ?? 1);
  const height = stem + PAD.top + PAD.bottom;
  const cx = width / 2;
  const baseline = PAD.top + stem;
  const text = (dx: number, dy: number, props: Record<string, unknown>) => {
    if (glyph === DOTTED_I) {
      const { stem: stemWidth, radius, dot, gap } = DOTTED_I_SHAPE;
      return (
        <G {...props} strokeLinejoin="round">
          <Rect x={cx + dx - stemWidth / 2} y={baseline + dy - stem} width={stemWidth} height={stem} rx={radius} />
          <Circle cx={cx + dx} cy={baseline + dy - stem - gap - dot} r={dot} />
        </G>
      );
    }
    return (
      <SvgText x={cx + dx} y={baseline + dy} fontFamily={fonts.display} fontSize={1} textAnchor="middle" strokeLinejoin="round" {...props}>
        {glyph}
      </SvgText>
    );
  };
  // Eyes sit on the upper part of the letter, looking left at the bench.
  const eye = (x: number) => (
    <G key={x}>
      <Circle cx={x} cy={baseline - CAP * 0.78} r={0.1} fill={colors.white} stroke={colors.black} strokeWidth={0.03} />
      <Circle cx={x - 0.035} cy={baseline - CAP * 0.76} r={0.045} fill={colors.black} />
    </G>
  );

  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
      <G transform={`rotate(${letter.tilt} ${cx} ${baseline})`}>
        {text(SHADOW.dx, SHADOW.dy, { fill: colors.black, stroke: colors.black, strokeWidth: OUTLINE })}
        {text(0, 0, { fill: colors.black, stroke: colors.black, strokeWidth: OUTLINE })}
        {text(0, 0, { fill: face })}
        {letter.eyes && [eye(cx - 0.13), eye(cx + 0.11)]}
      </G>
    </Svg>
  );
}

/** A letter placed on the scene; hops when hovered or tapped. */
function SceneLetter({ glyph, letter, bench }: { glyph: string; letter: BenchLetter; bench: BenchPlacement }) {
  const { rem } = useBreakpoint();
  const [hop] = useState(() => new Animated.Value(0));
  const [isHovered, setIsHovered] = useState(false);
  const isGroupReady = useGroupReady();
  const fontSize = (letter.cap / CAP) * bench.w;
  const width = (letter.advance + PAD.x * 2) * fontSize;
  const stem = CAP * (letter.stretch ?? 1);
  const height = (stem + PAD.top + PAD.bottom) * fontSize;

  const start = () => {
    hop.stopAnimation();
    Animated.sequence([
      Animated.timing(hop, { toValue: 1, duration: 160, easing: ease.power2Out, useNativeDriver: false }),
      Animated.spring(hop, { toValue: 0, friction: 3.5, tension: 150, useNativeDriver: false }),
    ]).start();
  };

  return (
    <Pressable
      // Decoration only: out of the tab order and hidden from screen readers.
      accessible={false}
      tabIndex={-1}
      aria-hidden
      {...({ dataSet: { cursor: 'pointer' } } as object)}
      onHoverIn={() => {
        setIsHovered(true);
        start();
      }}
      onHoverOut={() => setIsHovered(false)}
      onPress={start}
      style={[
        placeAt(rem, {
          x: bench.x + letter.x * bench.w - width / 2,
          y: bench.y + letter.baseline * bench.w - (PAD.top + stem) * fontSize,
          w: width,
          h: height,
        }),
        { zIndex: letter.zIndex, opacity: isGroupReady ? 1 : 0 },
      ]}
    >
      <Animated.View
        style={{
          width: '100%',
          height: '100%',
          transformOrigin: `50% ${((PAD.top + stem) / (stem + PAD.top + PAD.bottom)) * 100}%`,
          transform: [
            { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -0.18 * height * rem] }) },
            { rotate: hop.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${letter.tilt > 0 ? -5 : 5}deg`] }) },
          ],
        }}
      >
        <LetterArt glyph={glyph} letter={letter} face={isHovered ? letter.hover : colors.white} />
      </Animated.View>
    </Pressable>
  );
}

export interface BenchPlacement {
  /** Bench's top-left corner and width (rem). */
  x: number;
  y: number;
  w: number;
}

/**
 * The bench at the bottom of the page: the owner's name in big sticker letters
 * (some in front of the bench, some behind it) and the site's mascots around
 * it. The mascots link to LinkedIn, GitHub and email.
 */
export function BenchScene(bench: BenchPlacement) {
  const { t } = useTranslation();
  const { openPopup } = usePopup();
  const name = t('contact.benchName');
  const glyphs = Array.from(name);
  const { x, y, w } = bench;

  return (
    <>
      <ScreenReaderText>{name}</ScreenReaderText>
      {/* Part of the contact scene's LoadGroup (see ContactSection): it all appears together. */}
      <GroupDecor source={images.contact.bench} x={x} y={y} w={w} h={w * BENCH_RATIO} zIndex={Z.bench} />
      {BENCH_LETTERS.map((letter, index) => (
        <SceneLetter key={index} glyph={glyphs[index] ?? ''} letter={letter} bench={bench} />
      ))}
      {BENCH_PEEPS.map(({ source, x: left, feet, h, ...peep }) => (
        <SocialCharacter
          key={peep.id}
          {...peep}
          // The email person opens the message form instead of a mail app.
          onPress={peep.id === 'email' ? () => openPopup('order') : undefined}
          art={<LoadableImage accessibilityLabel="" source={source} contentFit="contain" contentPosition="bottom" style={{ width: '100%', height: '100%' }} />}
          box={{ x: x + left * w, y: y + (feet - h) * w, h: h * w }}
        />
      ))}
    </>
  );
}
