import { Image, type ImageSource } from 'expo-image';
import { Fragment, useEffect, useMemo, type ComponentRef, type ReactNode } from 'react';
import { Animated, Platform, StyleSheet, Text, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { RiveAnimation } from '@/components/animations/RiveAnimation';
import type { RiveAnimationProps } from '@/components/animations/RiveAnimation.types';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';

import { AppText, useTextStyle, type TextVariant } from './AppText';
import { useFadeIn } from './Decor';
import { RevealScope, useRevealScope } from './RevealScope';
import { ScreenReaderText } from './ScreenReaderText';

/** Timings of the two split-text reveals. */
const MODES = {
  /** Section headings (`data-anime-headline`): on scroll, top at 80%. */
  scroll: { shiftEx: 1, duration: 500, stagger: 30, delay: 0 },
  /** Hero headings (`data-hero-headline`): on page load. */
  intro: { shiftEx: 2, duration: 1000, stagger: 50, delay: 200 },
} as const;

/**
 * Where a decoration sits relative to the words it is tagged on, in em of the
 * heading's font size (so it scales with the text). `edge` picks the
 * horizontal reference: the words' left edge, centre or right edge; `dy` is
 * measured from the top of their line box.
 */
export interface HeadingAnchor {
  edge: 'left' | 'center' | 'right';
  dx: number;
  dy: number;
  w: number;
  h: number;
  /**
   * Marks that surround or underline the words (circle, box, underline)
   * stretch with them instead: they overhang by these margins (em) on each
   * side, so a longer translation stays covered. Overrides `edge`/`dx`/`w`.
   */
  fit?: { left: number; right: number };
}

/** A mark attached to tagged words — an image or a Rive animation; per-breakpoint placement. */
export interface HeadingDecoration {
  source?: ImageSource | number;
  rive?: Omit<RiveAnimationProps, 'style' | 'fallback'>;
  desktop?: HeadingAnchor;
  mobile?: HeadingAnchor;
  /** Fade-in delay (ms) after the heading starts revealing; defaults to after its letters. */
  fadeDelay?: number;
}

export type HeadingDecorations = Record<string, readonly HeadingDecoration[]>;

export interface RevealTextProps {
  /**
   * Plain text, or text with `<tag>words</tag>` marking decorated words.
   * Join names with `_` to put several marks on the same words: `<a_b>word</a_b>`.
   */
  text: string;
  variant?: TextVariant;
  style?: StyleProp<TextStyle>;
  mode?: keyof typeof MODES;
  /** Decorations for the tags used in `text`. */
  decorations?: HeadingDecorations;
  /** `'none'` for display text that is not a heading of its own (the hero's first line belongs to the h1 below it). */
  accessibilityRole?: 'header' | 'none';
  /** Heading level; defaults to the variant's (h1 and display: 1, h2: 2, h3: 3). */
  level?: number;
}

interface Segment {
  tag?: string;
  words: string[];
}

const TAG_PATTERN = /<(\w+)>(.*?)<\/\1>|([^<]+)/g;

/** Splits `a <b>c d</b> e` into word groups, keeping each tag's words together. */
const parseSegments = (text: string): Segment[] => {
  const segments: Segment[] = [];
  for (const match of text.matchAll(TAG_PATTERN)) {
    if (match[1]) {
      segments.push({ tag: match[1], words: (match[2] ?? '').split(' ').filter(Boolean) });
    } else {
      (match[3] ?? '').split(' ').filter(Boolean).forEach((word) => segments.push({ words: [word] }));
    }
  }
  return segments;
};

/** Removes decoration tags, for plain-text uses (labels, native). */
export const stripTags = (text: string): string => text.replace(/<\/?\w+>/g, '');

const inlineBlock = { display: 'inline-block' } as unknown as TextStyle;

/** GSAP's power2.out (a cubic ease-out) as a CSS curve. */
const POWER2_OUT = 'cubic-bezier(0.215, 0.61, 0.355, 1)';

const letterKeyframes = (mode: keyof typeof MODES) => ({
  animationKeyframes: {
    // 1ex is roughly half the font size; `em` follows the heading's own size.
    from: { opacity: 0, transform: `translateX(${MODES[mode].shiftEx * 0.5}em)` },
    to: { opacity: 1, transform: 'translateX(0em)' },
  },
  animationDuration: `${MODES[mode].duration}ms`,
  animationTimingFunction: POWER2_OUT,
  animationFillMode: 'both',
});

// Web: CSS keyframes (React Native Web only builds them from StyleSheet.create). They run on
// the compositor, so a long heading costs no JavaScript per frame while it is revealed.
const letterReveal = StyleSheet.create({
  scroll: letterKeyframes('scroll'),
  intro: letterKeyframes('intro'),
} as unknown as Record<keyof typeof MODES, TextStyle>);
const groupStyle = { display: 'inline-block', whiteSpace: 'nowrap', position: 'relative' } as unknown as TextStyle;

function AnchoredDecoration({ decoration, index, fontSize, isMobile }: { decoration: HeadingDecoration; index: number; fontSize: number; isMobile: boolean }) {
  const scope = useRevealScope();
  // Fades in after the heading's letters.
  const opacity = useFadeIn(decoration.fadeDelay ?? 350 + index * 100, Boolean(scope?.isRevealed));
  const anchor = isMobile ? decoration.mobile : decoration.desktop;
  if (!anchor) {
    return null;
  }

  const horizontal: ViewStyle = anchor.fit
    ? { left: -anchor.fit.left * fontSize, right: -anchor.fit.right * fontSize }
    : anchor.edge === 'left'
      ? { left: 0, marginLeft: anchor.dx * fontSize }
      : anchor.edge === 'right'
        ? { left: '100%', marginLeft: anchor.dx * fontSize }
        : { left: '50%', marginLeft: (anchor.dx - anchor.w / 2) * fontSize };

  return (
    <Animated.View
      aria-hidden
      style={[
        horizontal,
        {
          position: 'absolute',
          top: anchor.dy * fontSize,
          ...(anchor.fit ? null : { width: anchor.w * fontSize }),
          height: anchor.h * fontSize,
          // Marks stretched over the words (underlines, highlights, circles) are drawn behind the
          // letters: on top, the picture hid parts of the text.
          ...(anchor.fit ? { zIndex: -1 } : null),
          opacity,
          // Rive faces react to the pointer; images don't.
          pointerEvents: decoration.rive ? 'auto' : 'none',
        },
      ]}
    >
      {decoration.rive ? (
        <RiveAnimation {...decoration.rive} style={{ width: '100%', height: '100%' }} />
      ) : (
        decoration.source !== undefined && (
          <Image accessibilityLabel="" source={decoration.source} contentFit={anchor.fit ? 'fill' : 'contain'} style={{ width: '100%', height: '100%' }} />
        )
      )}
    </Animated.View>
  );
}

/**
 * Heading whose characters slide in from the right while fading in, one
 * after another. Tagged words can carry hand-drawn decorations that follow
 * them wherever the text wraps (any language). Native platforms render the
 * text statically, without decorations.
 */
/** Heading level of each text variant; without one, every heading would come out as an h1. */
const HEADING_LEVELS: Partial<Record<TextVariant, number>> = { display: 1, h1: 1, h2: 2, h3: 3 };

function RevealTextContent({ text, variant = 'h2', style, mode = 'scroll', decorations, accessibilityRole = 'header', level }: RevealTextProps) {
  const heading = accessibilityRole === 'header' ? { accessibilityRole, 'aria-level': level ?? HEADING_LEVELS[variant] ?? 2 } : {};
  const timing = MODES[mode];
  const scope = useRevealScope();
  const { isMobile } = useBreakpoint();
  const { ref, isInView } = useInView<ComponentRef<typeof Text>>(0.8);
  const fontSize = useTextStyle(variant).fontSize ?? 16;
  const segments = useMemo(() => parseSegments(text), [text]);
  const plainText = useMemo(() => stripTags(text), [text]);
  const shouldStart = mode === 'intro' || isInView;
  const reveal = scope?.reveal;

  // The decorations fade in after the letters.
  useEffect(() => {
    if (shouldStart && Platform.OS === 'web') {
      reveal?.();
    }
  }, [reveal, shouldStart]);

  if (Platform.OS !== 'web') {
    return (
      <AppText variant={variant} style={style} {...heading}>
        {plainText}
      </AppText>
    );
  }

  let charIndex = 0;
  let decorationIndex = 0;

  // Every letter runs the same CSS animation, each a little later than the one before; they
  // wait at the first frame (hidden) until the heading may start.
  const renderWord = (word: string): ReactNode =>
    Array.from(word).map((character) => {
      const index = charIndex++;
      return (
        <Text
          key={index}
          style={[
            inlineBlock,
            letterReveal[mode],
            { animationDelay: `${timing.delay + index * timing.stagger}ms`, animationPlayState: shouldStart ? 'running' : 'paused' } as unknown as TextStyle,
          ]}
        >
          {character}
        </Text>
      );
    });

  return (
    // A label is only allowed on an element with a role; plain display text is read from its letters.
    <AppText ref={ref} variant={variant} style={style} {...heading} aria-label={accessibilityRole === 'header' ? plainText : undefined}>
      {/* Without a role there is no label to carry the text, and the animated letters are hidden: read it from here. */}
      {accessibilityRole === 'none' ? <ScreenReaderText>{plainText}</ScreenReaderText> : null}
      {segments.map((segment, segmentIndex) => {
        const marks = segment.tag ? segment.tag.split('_').flatMap((name) => decorations?.[name] ?? []) : [];
        return (
          <Fragment key={segmentIndex}>
            <Text style={groupStyle} aria-hidden>
              {segment.words.map((word, wordIndex) => (
                <Fragment key={wordIndex}>
                  {renderWord(word)}
                  {wordIndex < segment.words.length - 1 ? ' ' : null}
                </Fragment>
              ))}
              {marks.map((decoration, markIndex) => (
                <AnchoredDecoration
                  key={markIndex}
                  decoration={decoration}
                  index={decorationIndex++}
                  fontSize={fontSize}
                  isMobile={isMobile}
                />
              ))}
            </Text>
            {segmentIndex < segments.length - 1 ? ' ' : null}
          </Fragment>
        );
      })}
    </AppText>
  );
}

export function RevealText(props: RevealTextProps) {
  // Decorated headings own their reveal scope unless one is provided above.
  const scope = useRevealScope();
  if (props.decorations && !scope) {
    return (
      <RevealScope>
        <RevealTextContent {...props} />
      </RevealScope>
    );
  }
  return <RevealTextContent {...props} />;
}
