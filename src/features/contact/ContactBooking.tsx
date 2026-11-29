import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { RevealText } from '@/components/ui/RevealText';
import { CONTACT_TITLE_DECORATIONS } from '@/data/headingDecorations';
import { BookingFlow } from '@/features/booking/BookingFlow';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { usePopup } from '@/providers/PopupProvider';

/** "Let's talk, book a call" with the contact heading's hand and underline. */
export function ContactBookingHeading() {
  const { t } = useTranslation();
  const { isMobile } = useBreakpoint();

  return (
    <RevealText
      text={t('booking.heading')}
      variant="h3"
      decorations={CONTACT_TITLE_DECORATIONS}
      style={{ textAlign: isMobile ? 'center' : 'left' }}
    />
  );
}

/**
 * Contents of the contact box: booking a call comes first; a message is a
 * small button underneath that opens the message form with "meeting request"
 * already picked, for visitors whom no free slot suits.
 */
export function ContactBooking() {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const { openPopup } = usePopup();

  return (
    <View style={{ flex: 1, justifyContent: 'space-between', gap: rem }}>
      <BookingFlow />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 0.6 * rem }}>
        <AppText variant="small">{t('booking.helloPrompt')}</AppText>
        <PillButton label={t('booking.helloButton')} variant="light" size="small" onPress={() => openPopup('order', { topic: 'meeting' })} />
      </View>
    </View>
  );
}
