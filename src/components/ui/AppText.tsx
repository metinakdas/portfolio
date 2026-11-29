import type { ComponentRef, Ref } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

export type TextVariant =
  | 'h1'
  | 'display'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'price'
  | 'body'
  | 'bodyMedium'
  | 'small'
  | 'label'
  | 'button'
  | 'nav'
  | 'caption';

interface VariantSpec {
  font: string;
  /** Font size in rem: [desktop, mobile]. */
  size: [number, number];
  lineHeight: number;
  /** Letter spacing in rem, or [desktop, mobile]. */
  letterSpacing?: number | [number, number];
  color?: string;
  uppercase?: boolean;
}

/** Typography scale (sizes in rem). */
const VARIANTS: Record<TextVariant, VariantSpec> = {
  h1: { font: fonts.display, size: [5.8, 2.5], lineHeight: 1.1, letterSpacing: [-0.2, -0.07], color: colors.black },
  display: { font: fonts.display, size: [10, 2.5], lineHeight: 1.1, letterSpacing: [-0.25, 0], color: colors.black },
  h2: { font: fonts.display, size: [3, 2], lineHeight: 1.08, letterSpacing: -0.01, color: colors.black },
  h3: { font: fonts.display, size: [2, 1.5], lineHeight: 1.08, color: colors.ink },
  h4: { font: fonts.bold, size: [1.5, 1.5], lineHeight: 1.2, letterSpacing: 0.01, color: colors.ink },
  price: { font: fonts.display, size: [1.5, 1.5], lineHeight: 1.08, letterSpacing: -0.01, color: colors.ink },
  body: { font: fonts.bold, size: [1.13, 1], lineHeight: 1.2, letterSpacing: 0.04, color: colors.ink },
  bodyMedium: { font: fonts.medium, size: [1, 1], lineHeight: 1.2, letterSpacing: 0.025, color: colors.ink },
  small: { font: fonts.medium, size: [0.87, 0.87], lineHeight: 1.2, letterSpacing: 0.01, color: colors.ink },
  label: { font: fonts.bold, size: [0.88, 1], lineHeight: 1.2, color: colors.ink },
  button: { font: fonts.medium, size: [1.13, 1], lineHeight: 1.2, letterSpacing: 0.01, color: colors.black },
  nav: { font: fonts.medium, size: [1, 1], lineHeight: 1.4, letterSpacing: 0.01, color: colors.black, uppercase: true },
  caption: { font: fonts.medium, size: [1, 0.75], lineHeight: 1.2, color: colors.grayText },
};

export const useTextStyle = (variant: TextVariant): TextStyle => {
  const { rem, isMobile } = useBreakpoint();
  const spec = VARIANTS[variant];
  const fontSize = spec.size[isMobile ? 1 : 0] * rem;
  const letterSpacing = Array.isArray(spec.letterSpacing) ? spec.letterSpacing[isMobile ? 1 : 0] : (spec.letterSpacing ?? 0);

  return {
    fontFamily: spec.font,
    fontSize,
    lineHeight: fontSize * spec.lineHeight,
    letterSpacing: letterSpacing * rem,
    color: spec.color ?? colors.ink,
    ...(spec.uppercase && { textTransform: 'uppercase' }),
  };
};

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  ref?: Ref<ComponentRef<typeof Text>>;
}

export function AppText({ variant = 'body', style, ...rest }: AppTextProps) {
  const variantStyle = useTextStyle(variant);
  return <Text style={[variantStyle, style]} {...rest} />;
}
