import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

import { CopyLinkButton } from './CopyLinkButton';
import type { SavedBooking } from './savedBooking';
import { formatLongDay, toDayKey } from './time';
import { useBookingTimeText } from './useBookingTimeText';

interface UpcomingBookingCardProps {
  booking: SavedBooking;
  timeZone: string;
  /** Removes the saved call from this browser. */
  onHide: () => void;
}

/** Shown above the calendar to a visitor who already booked a call from this browser. */
export function UpcomingBookingCard({ booking, timeZone, onHide }: UpcomingBookingCardProps) {
  const { t, i18n } = useTranslation();
  const { rem } = useBreakpoint();
  const { slotTimeWithOwner } = useBookingTimeText(timeZone);

  return (
    <View
      style={{
        gap: 0.35 * rem,
        borderWidth: 2,
        borderColor: colors.black,
        borderRadius: rem,
        paddingVertical: 0.7 * rem,
        paddingHorizontal: rem,
        backgroundColor: colors.mint,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 0.6 * rem }}>
        <AppText variant="label" style={{ color: colors.black }}>
          {t('booking.upcomingTitle')}
        </AppText>
        <Pressable accessibilityRole="button" accessibilityLabel={t('booking.hideUpcoming')} onPress={onHide} hitSlop={8}>
          <AppText variant="small" style={{ color: colors.grayText, textDecorationLine: 'underline' }}>
            {t('booking.hide')}
          </AppText>
        </Pressable>
      </View>
      <AppText variant="bodyMedium" style={{ color: colors.black }}>
        {t('booking.upcomingWhen', { date: formatLongDay(toDayKey(booking.start, timeZone), i18n.language), time: slotTimeWithOwner(booking.start) })}
      </AppText>
      <AppText variant="small" selectable style={{ color: colors.grayText }}>
        {booking.meetUrl.replace(/^https:\/\//, '')}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 0.6 * rem, marginTop: 0.15 * rem }}>
        <PillButton label={t('booking.join')} variant="prime" size="small" href={booking.meetUrl} />
        <CopyLinkButton url={booking.meetUrl} label={t('booking.copy')} size="small" />
      </View>
    </View>
  );
}
