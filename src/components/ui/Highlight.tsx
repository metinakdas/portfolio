import type { PropsWithChildren } from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/constants/theme';

/** Inline marker-style emphasis. Used as the `<hl>` tag inside translations. */
export function Highlight({ children }: PropsWithChildren) {
  return <Text style={styles.highlight}>{children}</Text>;
}

const styles = StyleSheet.create({
  highlight: {
    fontFamily: fonts.display,
    fontStyle: 'italic',
    color: colors.ink,
    backgroundColor: colors.lime,
  },
});
