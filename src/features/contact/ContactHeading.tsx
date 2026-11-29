import { Image } from 'expo-image';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { AppText } from '@/components/ui/AppText';
import { RevealText } from '@/components/ui/RevealText';
import { colors } from '@/constants/theme';
import { CONTACT_TITLE_DECORATIONS } from '@/data/headingDecorations';
import { useBreakpoint } from '@/hooks/useBreakpoint';

interface ContactHeadingProps {
  /** Single line with the waving hand between the two halves (order popup). */
  isInline?: boolean;
}

/** "Hey buddy! Go work with us" with its hand-drawn hand and underline. */
export function ContactHeading({ isInline = false }: ContactHeadingProps) {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();

  if (isInline) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 1.2 * rem }}>
        <AppText variant="h3" accessibilityRole="header" aria-level={2} style={{ color: colors.black }}>
          {t('contact.titleStart')}
        </AppText>
        <Image accessibilityLabel="" source={images.contact.headingHand} contentFit="contain" style={{ width: 2.5 * rem, height: 2.7 * rem, marginTop: -1.2 * rem }} />
        <RevealText text={t('contact.titleEnd')} variant="h3" accessibilityRole="none" decorations={CONTACT_TITLE_DECORATIONS} style={{ color: colors.black }} />
      </View>
    );
  }

  return <RevealText text={t('contact.title')} variant="h3" level={2} decorations={CONTACT_TITLE_DECORATIONS} style={{ textAlign: isMobile ? 'center' : 'left' }} />;
}
