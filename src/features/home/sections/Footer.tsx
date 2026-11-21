import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { colors, spacing } from '@/constants/theme';
import { getCurrentUtcYear } from '@/utils/date';

export function Footer() {
  const { t } = useTranslation();

  return (
    <View style={styles.footer}>
      <AppText variant="caption" style={styles.text}>
        {t('footer.rights', { year: getCurrentUtcYear() })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderTopWidth: 2,
    borderColor: colors.ink,
  },
  text: {
    textAlign: 'center',
  },
});
