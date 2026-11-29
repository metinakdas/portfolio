import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, Platform, Pressable, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { images } from '@/assets/images';
import { AppText } from '@/components/ui/AppText';
import { Monogram } from '@/components/ui/Monogram';
import { ScreenReaderText } from '@/components/ui/ScreenReaderText';
import { colors, fonts } from '@/constants/theme';
import type { SkillPin } from '@/data/skillPins';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useOnScreen } from '@/hooks/useOnScreen';
import { ease } from '@/utils/easing';
import { placeAt } from '@/utils/layout';

const PIN_SIZE = 3.25;
const CARD_WIDTH = 20.88;
/** Diameter (rem) of the pin's white dot: idle, hovered, opened. */
const DOT_SIZE = { idle: 1.87, hover: 2.25, active: 5 } as const;
const WANDER_EASINGS = [ease.power1InOut, ease.power2InOut, ease.power3InOut, ease.power4InOut];

const REACTIONS = [
  { icon: images.skills.reactionRocket, accent: colors.cardBlue, activeText: colors.white },
  { icon: images.skills.reactionThumbs, accent: colors.orange, activeText: colors.white },
  { icon: images.skills.reactionCheck, accent: colors.yellow, activeText: colors.ink },
] as const;

const random = (min: number, max: number) => min + Math.random() * (max - min);

/** Stops of the CSS drift (web): a random loop of this many points, one every ~2s. */
const DRIFT_STOPS = 8;
/**
 * Web: the same kind of random drift as CSS keyframes, generated once per pin.
 * The browser animates it by itself; the JS-driven version re-renders the pin
 * on every frame, which was the heaviest thing on the page.
 */
const createCssDrift = (): ViewStyle => {
  const frames: Record<string, { transform: string }> = { '0%': { transform: 'translate(0px, 0px) rotate(0deg)' } };
  for (let stop = 1; stop < DRIFT_STOPS; stop++) {
    const radius = random(20, 50);
    const angle = random(0, Math.PI * 2);
    frames[`${(stop * 100) / DRIFT_STOPS}%`] = {
      transform: `translate(${Math.round(radius * Math.cos(angle))}px, ${Math.round(radius * Math.sin(angle))}px) rotate(${Math.round(random(-60, 60))}deg)`,
    };
  }
  frames['100%'] = frames['0%'];
  return {
    animationKeyframes: frames,
    animationDuration: `${Math.round(random(14, 20))}s`,
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  } as unknown as ViewStyle;
};

const transition = (property: string, duration: number) => ({ transitionProperty: property, transitionDuration: `${duration}ms` }) as ViewStyle;

/** Endless random drift of the pin around its spot (20–50px, ±60°, 1–3s per move). */
const useWander = (isActive: boolean) => {
  const [position] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));
  const [rotation] = useState(() => new Animated.Value(0));
  const [cssDrift] = useState(() => (Platform.OS === 'web' ? createCssDrift() : null));

  useEffect(() => {
    if (!isActive || cssDrift) {
      return;
    }
    let isRunning = true;
    const move = () => {
      if (!isRunning) return;
      const radius = random(20, 50);
      const angle = random(0, Math.PI * 2);
      const duration = random(1000, 3000);
      const easing = WANDER_EASINGS[Math.floor(Math.random() * WANDER_EASINGS.length)];
      Animated.parallel([
        Animated.timing(position, {
          toValue: { x: radius * Math.cos(angle), y: radius * Math.sin(angle) },
          duration,
          easing,
          useNativeDriver: false,
        }),
        Animated.timing(rotation, { toValue: random(-60, 60), duration, easing, useNativeDriver: false }),
      ]).start(({ finished }) => finished && move());
    };
    move();
    return () => {
      isRunning = false;
      position.stopAnimation();
      rotation.stopAnimation();
    };
  }, [cssDrift, isActive, position, rotation]);

  const animated = useMemo(
    () => ({
      transform: [...position.getTranslateTransform(), { rotate: rotation.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] }) }],
    }),
    [position, rotation],
  );
  return cssDrift ?? animated;
};

interface ChatCardProps {
  pin: SkillPin;
  onClose: () => void;
}

/**
 * Chat card opened by a pin: it scales up from its corner, then the header
 * fades in, the message types itself and the reactions appear one by one.
 */
function ChatCard({ pin, onClose }: ChatCardProps) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const message = t(`skills.quotes.${pin.quote}`);
  const letters = useMemo(() => Array.from(message), [message]);
  const [scale] = useState(() => new Animated.Value(0));
  const [headerOpacity] = useState(() => new Animated.Value(0));
  const [reactionOpacity] = useState(() => REACTIONS.map(() => new Animated.Value(0)));
  const [typedCount, setTypedCount] = useState(-1);
  const [counts, setCounts] = useState<number[]>(() => [...pin.reactions]);
  const [pressed, setPressed] = useState<boolean[]>(() => REACTIONS.map(() => false));
  const [hoveredReaction, setHoveredReaction] = useState<number | null>(null);
  const [isCloseHovered, setIsCloseHovered] = useState(false);
  const typingTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const opening = Animated.sequence([
      Animated.timing(scale, { toValue: 1, duration: 500, easing: ease.power2Out, useNativeDriver: false }),
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: false }),
    ]);
    opening.start(({ finished }) => {
      if (!finished) return;
      // Typewriter: one more letter every 30ms, then the reactions.
      let count = 0;
      setTypedCount(0);
      typingTimer.current = setInterval(() => {
        count += 1;
        setTypedCount(count);
        if (count >= letters.length) {
          if (typingTimer.current) clearInterval(typingTimer.current);
          Animated.stagger(
            160,
            reactionOpacity.map((value) => Animated.timing(value, { toValue: 1, duration: 800, useNativeDriver: false })),
          ).start();
        }
      }, 30);
    });
    return () => {
      opening.stop();
      if (typingTimer.current) clearInterval(typingTimer.current);
    };
  }, [headerOpacity, letters.length, reactionOpacity, scale]);

  const handleReaction = (index: number) => {
    setCounts((current) => current.map((count, i) => (i === index ? count + 1 : count)));
    setPressed((current) => current.map((value, i) => value || i === index));
  };

  const cardX = pin.opensLeft ? pin.x - CARD_WIDTH - 1 : pin.x + 4.12;

  return (
    <Animated.View
      style={[
        placeAt(rem, { x: cardX, y: pin.y, w: CARD_WIDTH }),
        {
          zIndex: 10,
          backgroundColor: colors.white,
          borderWidth: 3,
          borderColor: colors.black,
          borderRadius: 1.13 * rem,
          padding: rem,
          gap: 1.25 * rem,
          transformOrigin: pin.opensLeft ? 'right top' : 'left top',
          transform: [{ scale }],
        } as ViewStyle,
      ]}
    >
      <Animated.View style={{ flexDirection: 'row', alignItems: 'center', gap: 0.75 * rem, opacity: headerOpacity }}>
        <Monogram size={2 * rem} />
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 0.5 * rem }}>
          <AppText variant="bodyMedium" style={{ fontFamily: fonts.bold }}>
            {t('skills.author')}
          </AppText>
          <AppText variant="bodyMedium" style={{ color: colors.grayText }}>
            {t('skills.time')}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('skills.close')}
          onPress={onClose}
          onHoverIn={() => setIsCloseHovered(true)}
          onHoverOut={() => setIsCloseHovered(false)}
          style={[
            {
              width: 2.25 * rem,
              height: 2.25 * rem,
              borderRadius: 3.25 * rem,
              borderWidth: 1,
              borderColor: isCloseHovered ? colors.white : colors.black,
              backgroundColor: isCloseHovered ? colors.black : colors.white,
              boxShadow: `1px 3px 0px 0px ${colors.black}`,
              alignItems: 'center',
              justifyContent: 'center',
            },
            transition('background-color, border-color', 250),
          ]}
        >
          <Svg width={1.1 * rem} height={1.1 * rem} viewBox="0 0 24 24">
            <Path d="M6 6l12 12M18 6L6 18" stroke={isCloseHovered ? colors.white : colors.black} strokeWidth={2} strokeLinecap="round" />
          </Svg>
        </Pressable>
      </Animated.View>

      <View style={{ gap: rem }}>
        <View
          style={{
            borderWidth: 2,
            borderColor: colors.black,
            borderRadius: 1.13 * rem,
            paddingVertical: rem,
            paddingLeft: rem,
            paddingRight: 2.38 * rem,
            opacity: typedCount < 0 ? 0 : 1,
          }}
        >
          <AppText variant="bodyMedium" style={{ letterSpacing: 0 }}>
            <ScreenReaderText>{message}</ScreenReaderText>
            {letters.map((letter, index) => (
              <AppText key={index} variant="bodyMedium" aria-hidden style={{ letterSpacing: 0, opacity: index < typedCount ? 1 : 0 }}>
                {letter}
              </AppText>
            ))}
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', gap: 0.38 * rem }}>
          {REACTIONS.map((reaction, index) => {
            const isPressed = pressed[index];
            const isHovered = hoveredReaction === index;
            return (
              <Animated.View key={index} style={{ opacity: reactionOpacity[index] }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${counts[index]}`}
                  onPress={() => handleReaction(index)}
                  onHoverIn={() => setHoveredReaction(index)}
                  onHoverOut={() => setHoveredReaction(null)}
                  style={{ paddingRight: 2, paddingBottom: 5 }}
                >
                  <View
                    style={{
                      position: 'absolute',
                      top: 5,
                      left: 2,
                      right: 0,
                      bottom: 0,
                      borderRadius: 3.25 * rem,
                      borderWidth: 1,
                      borderColor: colors.black,
                      backgroundColor: reaction.accent,
                    }}
                  />
                  <View
                    style={[
                      {
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 0.13 * rem,
                        paddingVertical: 0.25 * rem,
                        paddingHorizontal: 0.6 * rem,
                        borderRadius: 3.2 * rem,
                        borderWidth: 1,
                        borderColor: colors.black,
                        backgroundColor: isPressed ? reaction.accent : colors.white,
                        // Hover presses the pill onto its coloured shadow.
                        transform: [{ translateX: isHovered ? 2 : 0 }, { translateY: isHovered ? 5 : 0 }],
                      },
                      transition('transform, background-color', 300),
                    ]}
                  >
                    <Image accessibilityLabel="" source={reaction.icon} style={{ width: rem, height: rem }} />
                    <AppText variant="bodyMedium" style={{ fontFamily: fonts.regular, letterSpacing: 0, color: isPressed ? reaction.activeText : colors.ink }}>
                      {counts[index]}
                    </AppText>
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
}

/** The first words of a note, so each pin's spoken name tells the pins apart. */
const notePreview = (note: string) => {
  const words = note.split(/\s+/);
  return words.length > 5 ? `${words.slice(0, 5).join(' ')}…` : note;
};

/** Wandering map pin; clicking it opens a chat card with a developer joke. */
export function ChatPin({ pin }: { pin: SkillPin }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [openCount, setOpenCount] = useState(0);
  const { ref: pinRef, isOnScreen } = useOnScreen<ComponentRef<typeof Animated.View>>();
  const wander = useWander(isOnScreen);

  const dot = isOpen ? DOT_SIZE.active : isHovered ? DOT_SIZE.hover : DOT_SIZE.idle;
  const size = Math.max(PIN_SIZE, dot + 1.38);

  return (
    <>
      <Animated.View ref={pinRef} style={[placeAt(rem, { x: pin.x, y: pin.y, w: PIN_SIZE, h: PIN_SIZE }), { zIndex: 3 }, wander]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('skills.pinLabel', { preview: notePreview(t(`skills.quotes.${pin.quote}`)) })}
          aria-expanded={isOpen}
          onHoverIn={() => setIsHovered(true)}
          onHoverOut={() => setIsHovered(false)}
          onPress={() => {
            // Every click replays the opening sequence.
            setOpenCount((count) => count + 1);
            setIsOpen(true);
          }}
          style={[
            {
              width: size * rem,
              height: size * rem,
              backgroundColor: colors.blue,
              borderWidth: 0.5 * rem,
              borderColor: colors.blue,
              borderTopLeftRadius: 0,
              borderTopRightRadius: 18.75 * rem,
              borderBottomRightRadius: 18.75 * rem,
              borderBottomLeftRadius: 18.75 * rem,
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            } as ViewStyle,
            transition('width, height', 300),
          ]}
        >
          <View
            style={[
              {
                width: dot * rem,
                height: dot * rem,
                borderRadius: dot * rem,
                backgroundColor: colors.white,
                alignItems: 'center',
                justifyContent: 'center',
              },
              transition('width, height', 300),
            ]}
          >
            <Monogram size={1.5 * rem} />
          </View>
        </Pressable>
      </Animated.View>

      {isOpen && <ChatCard key={openCount} pin={pin} onClose={() => setIsOpen(false)} />}
    </>
  );
}
