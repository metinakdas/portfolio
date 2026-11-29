import { useState } from 'react';
import { Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { cssEase } from '@/utils/easing';
import { UNSELECTABLE } from '@/utils/layout';
import { linkProps } from '@/utils/openLink';

import { AppText } from './AppText';

export type PillButtonVariant = 'dark' | 'light' | 'prime';

export interface PillButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: PillButtonVariant;
  /** `small` is the 1rem label used inside pricing cards. */
  size?: 'regular' | 'small';
  style?: StyleProp<ViewStyle>;
  /** Makes the button a link to this address (a real `<a>` on web) instead of calling `onPress`. */
  href?: string;
}

interface Surface {
  background: string;
  border: string;
  text: string;
  /** Colour that sweeps up from the bottom on hover. */
  fill: string;
  hoverBorder: string;
  hoverText: string;
}

const SURFACES: Record<PillButtonVariant, Surface> = {
  dark: { background: colors.black, border: colors.white, text: colors.white, fill: colors.white, hoverBorder: colors.black, hoverText: colors.black },
  light: { background: colors.white, border: colors.black, text: colors.black, fill: colors.black, hoverBorder: colors.white, hoverText: colors.white },
  prime: { background: colors.limeSoft, border: colors.black, text: colors.black, fill: colors.mint, hoverBorder: colors.black, hoverText: colors.black },
};

/** CSS transitions (web only; ignored on native). */
const transition = (property: string, duration: number, easing: string, delay = 0) =>
  ({ transitionProperty: property, transitionDuration: `${duration}ms`, transitionTimingFunction: easing, transitionDelay: `${delay}ms` }) as ViewStyle;

/**
 * The rounded, hard-shadowed button used across the site.
 * Hover: pops to 105% with an overshoot, the opposite colour fills it from
 * the bottom and the label colour flips.
 */
export function PillButton({ label, variant = 'dark', size = 'regular', style, href, onHoverIn, onHoverOut, ...rest }: PillButtonProps) {
  const { rem, isMobile } = useBreakpoint();
  const [isHovered, setIsHovered] = useState(false);
  const surface = SURFACES[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onHoverIn={(event) => {
        setIsHovered(true);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setIsHovered(false);
        onHoverOut?.(event);
      }}
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          paddingVertical: 0.75 * rem,
          paddingHorizontal: (isMobile ? 1.94 : 1.06) * rem,
          borderRadius: 3.25 * rem,
          borderWidth: 1,
          borderColor: isHovered ? surface.hoverBorder : surface.border,
          backgroundColor: surface.background,
          boxShadow: `1px 3px 0px 0px ${colors.black}`,
          transform: [{ scale: isHovered ? 1.05 : 1 }],
          cursor: 'pointer',
        } as ViewStyle,
        transition('transform, border-color', 500, cssEase.backOut),
        UNSELECTABLE,
        style,
      ]}
      {...rest}
      {...(href ? linkProps(href) : null)}
    >
      <View
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            height: '100%',
            top: isHovered ? 0 : '100%',
            borderRadius: 9999,
            backgroundColor: surface.fill,
            pointerEvents: 'none',
          },
          transition('top', 300, cssEase.standard, 150),
        ]}
      />
      <AppText
        variant="button"
        numberOfLines={1}
        style={[
          { color: isHovered ? surface.hoverText : surface.text, textAlign: 'center' },
          transition('color', 300, cssEase.standard),
          size === 'small' && { fontSize: rem, lineHeight: 1.2 * rem },
          variant === 'prime' && { fontFamily: fonts.bold },
        ]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
