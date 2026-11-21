import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius } from '@/constants/theme';

import { AppText } from './AppText';

export type PillButtonVariant = 'solid' | 'outline' | 'accent';

export interface PillButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: PillButtonVariant;
  style?: StyleProp<ViewStyle>;
}

interface InteractionState {
  pressed: boolean;
  hovered?: boolean;
}

export function PillButton({ label, variant = 'outline', style, ...rest }: PillButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={(state) => {
        const { pressed, hovered } = state as InteractionState;
        return [
          styles.base,
          containerStyles[variant],
          hovered && styles.hovered,
          pressed && styles.pressed,
          style,
        ];
      }}
      {...rest}
    >
      <AppText style={[styles.label, variant === 'solid' && styles.labelOnSolid]}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.ink,
    boxShadow: `1px 3px 0px 0px ${colors.ink}`,
  },
  hovered: {
    transform: [{ translateY: -2 }],
    boxShadow: `1px 5px 0px 0px ${colors.ink}`,
  },
  pressed: {
    transform: [{ translateY: 2 }],
    boxShadow: `0px 1px 0px 0px ${colors.ink}`,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 20,
    color: colors.ink,
  },
  labelOnSolid: {
    color: colors.paper,
  },
});

const containerStyles = StyleSheet.create({
  solid: { backgroundColor: colors.ink },
  outline: { backgroundColor: colors.paper },
  accent: { backgroundColor: colors.lime },
});
