import { StyleSheet, View } from 'react-native';

import { colors, fonts, radius } from '@/constants/theme';

import { AppText } from './AppText';

export interface ChipProps {
  label: string;
  color?: string;
}

export function Chip({ label, color = colors.paper }: ChipProps) {
  return (
    <View style={[styles.chip, { backgroundColor: color }]}>
      <AppText style={styles.label}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 17,
    color: colors.ink,
  },
});
