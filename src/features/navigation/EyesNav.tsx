import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { SECTION_IDS, type SectionId } from '@/constants/sections';
import { fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

import { useActiveSection } from './useActiveSection';

/** Palette of the "5 · Göz takibi" (eye tracking) navbar mockup. */
const INK = '#111111';
const PAPER = '#ffffff';
const RING = '#C9EC3B';
const DRAFT = '#8A8A84';

/** How far a pupil may move inside its eye (in the eye drawing's 26×18 units), sideways and up/down. */
const REACH_X = 2.8;
const REACH_Y = 1.5;

type Point = { x: number; y: number };

/*
 * Where the pointer is while it is over the navigation bar (null elsewhere).
 * One shared listener for every pair of eyes; each pair is told at most once a
 * frame and redraws only itself, so the rest of the bar never re-renders.
 */
let pointer: Point | null = null;
let barBottom = 0;
const setBarBottom = (bottom: number) => {
  barBottom = bottom;
};
const listeners = new Set<() => void>();
let frame = 0;
let latest: Point | null = null;
/** Bumped whenever the eyes may have moved on screen (resize, a click that may switch the language), so they measure again. */
let layoutVersion = 0;

const publish = () => {
  frame = 0;
  if (!pointer && latest) {
    // The pointer has just come onto the bar: measure afresh.
    layoutVersion += 1;
  }
  pointer = latest;
  listeners.forEach((listener) => listener());
};

const schedule = () => {
  if (!frame) {
    frame = requestAnimationFrame(publish);
  }
};

const onPointerMove = (event: PointerEvent) => {
  latest = event.clientY <= barBottom ? { x: event.clientX, y: event.clientY } : null;
  if (latest || pointer) {
    schedule();
  }
};

const onPointerLeave = () => {
  latest = null;
  schedule();
};

const onLayoutChange = () => {
  layoutVersion += 1;
  schedule();
};

/** The eyes moved without a resize (the bar slid in, the labels changed width): measure them again. */
export const refreshEyesLayout = onLayoutChange;

const subscribe = (listener: () => void) => {
  if (listeners.size === 0 && Platform.OS === 'web') {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onLayoutChange, { passive: true });
    window.addEventListener('resize', onLayoutChange, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && Platform.OS === 'web') {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onLayoutChange);
      window.removeEventListener('resize', onLayoutChange);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    }
  };
};

/** Sets how far down (px from the top of the window) the pointer counts as being on the bar, for the eyes to follow it; 0 turns tracking off. */
export const useEyesTrackingArea = (bottom: number) => {
  useEffect(() => setBarBottom(bottom), [bottom]);
};

// Web: CSS keyframes (React Native Web only builds them from StyleSheet.create). An occasional blink.
const styles = StyleSheet.create({
  blink: {
    animationKeyframes: { '0%': { transform: 'scaleY(1)' }, '93%': { transform: 'scaleY(1)' }, '96%': { transform: 'scaleY(0.1)' }, '100%': { transform: 'scaleY(1)' } },
    animationDuration: '5s',
    animationIterationCount: 'infinite',
  },
} as unknown as Record<'blink', ViewStyle>);

interface GooglyEyesProps {
  width: number;
  /** Pupil offset (eye units) when the pointer is not on the bar. */
  rest: Point;
  /** Seconds before the first blink, so two pairs don't blink in sync. */
  blinkDelay?: number;
}

/**
 * A pair of doodle eyes whose pupils turn towards the pointer while it is on
 * the navigation bar — so they look at the menu item being hovered — and blink
 * now and then. Reduced motion: the site's CSS rule stops the blink; the gaze
 * still follows (it only moves when the visitor does).
 */
export function GooglyEyes({ width, rest, blinkDelay = 0 }: GooglyEyesProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [offset, setOffset] = useState<Point>(rest);

  useEffect(() => {
    // The eyes' centre, measured once per layout change rather than every frame (a read after each redraw would force a layout).
    let centre: Point | null = null;
    let measuredAt = -1;
    const update = () => {
      const node = ref.current as unknown as HTMLElement | null;
      if (!pointer || !node || typeof node.getBoundingClientRect !== 'function') {
        setOffset(rest);
        return;
      }
      if (!centre || measuredAt !== layoutVersion) {
        const box = node.getBoundingClientRect();
        centre = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        measuredAt = layoutVersion;
      }
      const dx = pointer.x - centre.x;
      const dy = pointer.y - centre.y;
      const distance = Math.hypot(dx, dy) || 1;
      // Close to the eyes the pupils move only part of the way; further off they reach the edge.
      const pull = Math.min(1, distance / 60);
      const x = Math.round((dx / distance) * REACH_X * pull * 20) / 20;
      const y = Math.round((dy / distance) * REACH_Y * pull * 20) / 20;
      setOffset((current) => (current.x === x && current.y === y ? current : { x, y }));
    };
    return subscribe(update);
  }, [rest]);

  return (
    <View ref={ref} aria-hidden style={[{ width, height: (width * 18) / 26 }, styles.blink, { animationDelay: `${blinkDelay}s` } as unknown as ViewStyle]}>
      <Svg width={width} height={(width * 18) / 26} viewBox="0 0 26 18" style={{ overflow: 'visible' }}>
        <Ellipse cx={7} cy={9} rx={5.5} ry={7} fill={PAPER} stroke={INK} strokeWidth={2} />
        <Ellipse cx={19} cy={9} rx={5.5} ry={7} fill={PAPER} stroke={INK} strokeWidth={2} />
        <G transform={`translate(${offset.x.toFixed(2)} ${offset.y.toFixed(2)})`}>
          <Circle cx={7} cy={9} r={2.6} fill={INK} />
          <Circle cx={19} cy={9} r={2.6} fill={INK} />
        </G>
      </Svg>
    </View>
  );
}

const RING_PATH = 'M74 6 C34 2 8 12 8 28 C8 46 50 52 86 48 C114 45 122 30 114 18 C106 7 82 4 54 8';

type PressState = { hovered?: boolean; focused?: boolean };
const isPointedAt = (state: unknown) => Boolean((state as PressState).hovered || (state as PressState).focused);

/**
 * The lime marker loop around a name. It stays around the current section, and
 * is drawn in from left to right while the pointer (or keyboard focus) is on any
 * other link, wiping back when it leaves (a clip transition; the site's
 * reduced-motion rule makes it instant).
 */
function MarkerRing({ isDrawn }: { isDrawn: boolean }) {
  return (
    <View
      aria-hidden
      style={
        {
          position: 'absolute',
          left: -9,
          right: -9,
          top: -4,
          bottom: -4,
          clipPath: isDrawn ? 'inset(-6px -6px -6px -6px)' : 'inset(-6px 100% -6px -6px)',
          transitionProperty: 'clip-path',
          transitionDuration: '300ms',
          transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: 'none',
        } as unknown as ViewStyle
      }
    >
      <Svg width="100%" height="100%" viewBox="0 0 126 56" preserveAspectRatio="none">
        <Path d={RING_PATH} fill="none" stroke={RING} strokeWidth={5} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

interface EyesNavLinksProps {
  onNavigate: (id: SectionId) => void;
  onBlog: () => void;
}

/** Plain links, contact included: the current one circled with a lime marker, and hovering any other draws one around it. */
export function EyesNavLinks({ onNavigate, onBlog }: EyesNavLinksProps) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const active = useActiveSection();
  const text = Math.max(0.94 * rem, 12);
  const link: ViewStyle = { height: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {SECTION_IDS.map((id) => {
        const isActive = id === active;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            aria-current={isActive ? 'location' : undefined}
            onPress={() => onNavigate(id)}
            style={link}
          >
            {(state) => (
              <>
                <MarkerRing isDrawn={isActive || isPointedAt(state)} />
                <AppText
                  numberOfLines={1}
                  style={
                    { fontFamily: isActive ? fonts.bold : fonts.semiBold, fontWeight: isActive ? '800' : '600', fontSize: text, lineHeight: text * 1.25, color: INK } as object
                  }
                >
                  {t(`nav.${id}`)}
                </AppText>
              </>
            )}
          </Pressable>
        );
      })}
      <Pressable accessibilityRole="button" accessibilityLabel={`${t('nav.blog')}, ${t('common.soon')}`} onPress={onBlog} style={link}>
        {(state) => (
          <>
            <MarkerRing isDrawn={isPointedAt(state)} />
            <AppText style={{ fontFamily: fonts.semiBold, fontSize: text, lineHeight: text * 1.25, color: DRAFT }}>{t('nav.blog')}</AppText>
            <AppText aria-hidden style={{ position: 'relative', top: -7, marginLeft: 4, fontFamily: fonts.bold, fontSize: 10, lineHeight: 12, color: DRAFT } as object}>
              {t('nav.soonNote').replace('!', '')}
            </AppText>
          </>
        )}
      </Pressable>
    </View>
  );
}
