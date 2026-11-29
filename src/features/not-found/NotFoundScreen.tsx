import { Image } from 'expo-image';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

/** Shown for any address other than the home page; the button leads back to it. */
export function NotFoundScreen({ onGoHome }: { onGoHome: () => void }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1.5 * rem, padding: 1.5 * rem, backgroundColor: colors.white }}>
      <Image accessibilityLabel="" source={images.popup.mascotSoon} contentFit="contain" style={{ width: 12 * rem, height: 14 * rem }} />
      <AppText variant="h3" accessibilityRole="header" aria-level={1} style={{ textAlign: 'center' }}>
        {t('notFound.title')}
      </AppText>
      <PillButton label={t('notFound.action')} variant="dark" onPress={onGoHome} />
    </View>
  );
}
