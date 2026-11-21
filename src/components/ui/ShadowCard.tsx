import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

export interface ShadowCardProps extends PropsWithChildren {
  /** Color of the hard offset shadow behind the card. */
  shadowColor?: string;
  shadowOffset?: number;
  style?: StyleProp<ViewStyle>;
}

/** Outlined card with a hard, comic-style offset shadow. */
export function ShadowCard({
  children,
  shadowColor = colors.ink,
  shadowOffset = 8,
  style,
}: ShadowCardProps) {
  const offset = `${shadowOffset}px ${shadowOffset}px`;

  return (
    <View
      style={[
        styles.card,
        { boxShadow: `${offset} 0px 0px ${shadowColor}, ${offset} 0px 2px ${colors.ink}` },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paper,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
});
