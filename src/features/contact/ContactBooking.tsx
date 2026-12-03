import { useRef } from 'react';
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
 *
 * `onContentHeight` gets the height (px) the contents need, which can be more than
 * the box: error messages and the bot check's box appear only while the form is
 * filled in. The phone layout grows the box (and its frame) to fit.
 */
export function ContactBooking({ onContentHeight }: { onContentHeight?: (height: number) => void }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const { openPopup } = usePopup();
  const heights = useRef({ flow: 0, prompt: 0 });

  const report = (part: 'flow' | 'prompt', height: number) => {
    heights.current[part] = height;
    onContentHeight?.(heights.current.flow + rem + heights.current.prompt);
  };

  return (
    <View style={{ flex: 1, justifyContent: 'space-between', gap: rem }}>
      <View onLayout={(event) => report('flow', event.nativeEvent.layout.height)}>
        <BookingFlow />
      </View>
      <View
        onLayout={(event) => report('prompt', event.nativeEvent.layout.height)}
        style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 0.6 * rem }}
      >
        <AppText variant="small">{t('booking.helloPrompt')}</AppText>
        <PillButton label={t('booking.helloButton')} variant="light" size="small" onPress={() => openPopup('order', { topic: 'meeting' })} />
      </View>
    </View>
  );
}
