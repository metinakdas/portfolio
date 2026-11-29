import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

import { formatLongDay, toDayKey } from './time';
import type { Booking } from './types';
import { useBookingTimeText } from './useBookingTimeText';

interface BookingConfirmationProps {
  booking: Booking;
  email: string;
  timeZone: string;
  /** Back to the calendar. */
  onClose: () => void;
}

export function BookingConfirmation({ booking, email, timeZone, onClose }: BookingConfirmationProps) {
  const { t, i18n } = useTranslation();
  const { rem } = useBreakpoint();
  const { slotTimeWithOwner } = useBookingTimeText(timeZone);
  // Only a Google Meet address becomes a link, whatever the backend answers.
  const meetUrl = booking.meetUrl && /^https:\/\/meet\.google\.com\//.test(booking.meetUrl) ? booking.meetUrl : null;

  return (
    <View style={{ alignItems: 'center', gap: 1.2 * rem, paddingVertical: rem }}>
      <Svg width={4.5 * rem} height={4.5 * rem} viewBox="0 0 48 48" aria-hidden>
        <Circle cx={24} cy={24} r={21} fill={colors.limeSoft} stroke={colors.black} strokeWidth={2.5} />
        <Path d="M14 25l7 7 13-15" stroke={colors.black} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      <AppText variant="h3" accessibilityRole="header" aria-level={3} style={{ color: colors.black, textAlign: 'center' }}>
        {t('booking.doneTitle')}
      </AppText>
      <AppText variant="bodyMedium" style={{ textAlign: 'center', maxWidth: 20 * rem }}>
        {t('booking.doneText', {
          email,
          date: formatLongDay(toDayKey(booking.start, timeZone), i18n.language),
          time: slotTimeWithOwner(booking.start),
        })}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 0.75 * rem, marginTop: 0.5 * rem }}>
        {meetUrl && <PillButton label={t('booking.openMeet')} variant="prime" href={meetUrl} />}
        <PillButton label={t('booking.done')} variant={meetUrl ? 'light' : 'dark'} onPress={onClose} />
      </View>
    </View>
  );
}
