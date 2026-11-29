import { useEffect, useMemo, type ComponentRef, type ReactNode } from 'react';
import { Animated, Platform, Text, type TextStyle } from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { useInView } from '@/hooks/useInView';
import { ease } from '@/utils/easing';

import { ScreenReaderText } from './ScreenReaderText';

const LETTER_STAGGER = 50;

const baseStyle: TextStyle = {
  fontFamily: fonts.script,
  fontWeight: '400',
  color: colors.limeSoft,
};

const outlineStyle = Platform.select<TextStyle>({
  web: { WebkitTextStroke: `1px ${colors.black}` } as TextStyle,
  default: { textShadowColor: colors.black, textShadowRadius: 1.5, textShadowOffset: { width: 0, height: 0 } },
});

const toText = (children: ReactNode): string =>
  Array.isArray(children) ? children.map(toText).join('') : typeof children === 'string' || typeof children === 'number' ? String(children) : '';

/**
 * Hand-lettered emphasis (Knewave, black outline), used as the `<hl>` tag in
 * translations. On web it "draws" itself once it scrolls into view: letters
 * fade in one by one, then each turns from white to lime
 * (a hand-lettering effect).
 */
export function Highlight({ children }: { children?: ReactNode }) {
  const text = toText(children);
  const letters = useMemo(() => Array.from(text), [text]);
  const { ref, isInView } = useInView<ComponentRef<typeof Text>>(0.9);
  const opacity = useMemo(() => letters.map(() => new Animated.Value(0)), [letters]);
  const tint = useMemo(() => letters.map(() => new Animated.Value(0)), [letters]);

  useEffect(() => {
    if (!isInView || Platform.OS !== 'web') {
      return;
    }
    const animation = Animated.parallel([
      Animated.stagger(
        LETTER_STAGGER,
        opacity.map((value) => Animated.timing(value, { toValue: 1, duration: 1000, easing: ease.power2Out, useNativeDriver: false })),
      ),
      Animated.sequence([
        Animated.delay(700),
        Animated.stagger(
          LETTER_STAGGER,
          tint.map((value) => Animated.timing(value, { toValue: 1, duration: 1000, easing: ease.linear, useNativeDriver: false })),
        ),
      ]),
    ]);
    animation.start();
    return () => animation.stop();
  }, [isInView, opacity, tint]);

  if (Platform.OS !== 'web') {
    return <Text style={[baseStyle, outlineStyle]}>{children}</Text>;
  }

  return (
    <Text ref={ref} style={[baseStyle, outlineStyle]}>
      <ScreenReaderText>{text}</ScreenReaderText>
      {letters.map((letter, index) => (
        <Animated.Text
          key={index}
          aria-hidden
          style={{
            opacity: opacity[index],
            color: tint[index]?.interpolate({ inputRange: [0, 1], outputRange: [colors.white, colors.limeSoft] }),
          }}
        >
          {letter}
        </Animated.Text>
      ))}
    </Text>
  );
}
