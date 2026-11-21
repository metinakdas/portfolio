import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Mascot } from '@/components/illustrations/Mascot';
import { AppText } from '@/components/ui/AppText';
import { Highlight } from '@/components/ui/Highlight';
import { WindowFrame } from '@/components/ui/WindowFrame';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import type { FactItem } from '@/types/content';

export interface FactWindowProps {
  fact: FactItem;
  style?: StyleProp<ViewStyle>;
}

/** A window with the mascot sharing one fact in a speech bubble. */
export function FactWindow({ fact, style }: FactWindowProps) {
  const { t } = useTranslation();

  return (
    <View style={[styles.container, style]}>
      <View style={styles.bubble}>
        <AppText style={styles.quote}>{t(`about.facts.${fact.id}.quote`)}</AppText>
      </View>
      <View style={styles.bubbleTail} />

      <WindowFrame>
        <Mascot size={104} color={fact.mascotColor} mood={fact.mascotMood} />
      </WindowFrame>

      <View style={styles.caption}>
        <AppText style={styles.label}>{t(`about.facts.${fact.id}.label`)}</AppText>
        <AppText style={styles.tag}>
          <Highlight>{t(`about.facts.${fact.id}.tag`)}</Highlight>
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 190,
  },
  bubble: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm + 4,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radius.md,
    backgroundColor: colors.paper,
  },
  bubbleTail: {
    width: 14,
    height: 14,
    marginTop: -8,
    marginLeft: 36,
    marginBottom: 4,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    transform: [{ rotate: '45deg' }],
  },
  quote: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
  },
  caption: {
    alignItems: 'center',
    gap: 2,
    marginTop: spacing.sm + 2,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'center',
  },
  tag: {
    fontSize: 13,
    lineHeight: 18,
  },
});
