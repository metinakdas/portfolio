import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Mascot } from '@/components/illustrations/Mascot';
import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { colors, spacing } from '@/constants/theme';

export default function NotFoundRoute() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Mascot size={140} color={colors.orange} mood="wink" />
      <AppText variant="h3" style={styles.title}>
        {t('notFound.title')}
      </AppText>
      <PillButton label={t('notFound.action')} variant="solid" onPress={() => router.replace('/')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.paper,
  },
  title: {
    textAlign: 'center',
  },
});
