import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius } from '@/constants/theme';

import { AppText } from './AppText';

export interface StickerProps {
  label: string;
  /** Rotation in degrees. */
  rotation?: number;
  variant?: 'light' | 'dark' | 'accent';
  style?: StyleProp<ViewStyle>;
}

/** Small tilted label, like a sticker slapped onto the page. */
export function Sticker({ label, rotation = -6, variant = 'dark', style }: StickerProps) {
  return (
    <View style={[styles.base, variantStyles[variant], { transform: [{ rotate: `${rotation}deg` }] }, style]}>
      <AppText style={[styles.label, variant === 'dark' && styles.labelOnDark]}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.ink,
    boxShadow: `2px 3px 0px 0px ${colors.lime}, 2px 3px 0px 1.5px ${colors.ink}`,
  },
  label: {
    fontFamily: fonts.display,
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
  labelOnDark: {
    color: colors.paper,
  },
});

const variantStyles = StyleSheet.create({
  light: { backgroundColor: colors.paper },
  dark: { backgroundColor: colors.ink },
  accent: { backgroundColor: colors.lime },
});
