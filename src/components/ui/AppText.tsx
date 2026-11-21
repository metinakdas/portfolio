import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts } from '@/constants/theme';

export type TextVariant = 'display' | 'h2' | 'h3' | 'body' | 'bodyStrong' | 'caption' | 'label';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
}

export function AppText({ variant = 'body', style, ...rest }: AppTextProps) {
  return <Text style={[styles[variant], style]} {...rest} />;
}

const styles = StyleSheet.create({
  display: {
    fontFamily: fonts.display,
    fontSize: 92,
    lineHeight: 100,
    letterSpacing: -3,
    color: colors.ink,
  },
  h2: {
    fontFamily: fonts.display,
    fontSize: 48,
    lineHeight: 54,
    letterSpacing: -0.2,
    color: colors.ink,
  },
  h3: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    color: colors.text,
  },
  body: {
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 25,
    color: colors.text,
  },
  bodyStrong: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 25,
    color: colors.text,
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    color: colors.ink,
  },
});
