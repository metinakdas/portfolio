import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { Skeleton } from '@/components/ui/Skeleton';

import { BookingCalendar } from './BookingCalendar';
import { BookingConfirmation } from './BookingConfirmation';
import { BookingDetailsStep } from './BookingDetailsStep';
import { BookingNotice } from './BookingNotice';
import { forgetBooking, loadUpcomingBooking, saveBooking, type SavedBooking } from './savedBooking';
import { formatLongDay, getVisitorTimeZone, groupSlotsByDay, toDayKey, toMonthKey } from './time';
import { TimeSlotList } from './TimeSlotList';
import { UpcomingBookingCard } from './UpcomingBookingCard';
import type { Booking, DayKey, IsoDateTime, MonthKey } from './types';
import { useAvailability } from './useAvailability';
import { useBookingTimeText } from './useBookingTimeText';

type Step = { name: 'day' } | { name: 'time'; day: DayKey } | { name: 'details'; slot: IsoDateTime } | { name: 'done'; booking: Booking; email: string };

/** "‹ 27 Kasım Cuma": goes one step back. */
function BackRow({ label, onPress }: { label: string; onPress: () => void }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('booking.back')}: ${label}`}
      onPress={onPress}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 0.6 * rem, alignSelf: 'flex-start' }}
    >
      <View
        style={{
          width: 2.25 * rem,
          height: 2.25 * rem,
          borderRadius: 1.125 * rem,
          borderWidth: 2,
          borderColor: colors.black,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isHovered ? colors.limeSoft : colors.white,
        }}
      >
        <Svg width={rem} height={rem} viewBox="0 0 24 24">
          <Path d="M15 5l-7 7 7 7" stroke={colors.black} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
      <AppText variant="body" style={{ color: colors.black, textTransform: 'capitalize' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

/**
 * Calendly-style flow sized for the narrow contact box, one step at a time:
 * day → time → name and e-mail → done. The backend puts the call in Metin's
 * Google Calendar and e-mails the invite.
 */
export function BookingFlow() {
  const { t, i18n } = useTranslation();
  const { rem } = useBreakpoint();
  const timeZone = useMemo(() => getVisitorTimeZone(), []);
  const { state, reload } = useAvailability();

  const [step, setStep] = useState<Step>({ name: 'day' });
  const [chosenMonth, setChosenMonth] = useState<MonthKey | null>(null);
  const [hasLostSlot, setHasLostSlot] = useState(false);
  // Read once on mount: a call booked earlier from this browser that has not ended yet.
  const [upcoming, setUpcoming] = useState<SavedBooking | null>(() => loadUpcomingBooking());

  const availability = state.status === 'ready' ? state.availability : null;
  const slotsByDay = useMemo(() => groupSlotsByDay(availability?.slots ?? [], timeZone), [availability, timeZone]);
  const availableDays = useMemo(() => new Set(slotsByDay.keys()), [slotsByDay]);
  const days = [...slotsByDay.keys()];
  const firstDay = days[0];
  const lastDay = days[days.length - 1];
  const month = chosenMonth ?? (firstDay ? toMonthKey(firstDay) : null);
  const { describeTimeZone } = useBookingTimeText(timeZone);

  // On the time step, describe the zone as it is on that day (DST can shift the gap to Turkey).
  const noteInstant = step.name === 'time' ? slotsByDay.get(step.day)?.[0] : undefined;
  const timeZoneNote = (
    <AppText variant="small" style={{ color: colors.grayText }}>
      {describeTimeZone(noteInstant)}
    </AppText>
  );

  if (step.name === 'done') {
    return (
      <BookingConfirmation
        booking={step.booking}
        email={step.email}
        timeZone={timeZone}
        onClose={() => {
          setUpcoming(loadUpcomingBooking());
          setStep({ name: 'day' });
          reload();
        }}
      />
    );
  }

  if (step.name === 'details' && availability) {
    return (
      <BookingDetailsStep
        slot={step.slot}
        slotMinutes={availability.slotMinutes}
        timeZone={timeZone}
        onBack={() => setStep({ name: 'time', day: toDayKey(step.slot, timeZone) })}
        onBooked={(booking, email) => {
          saveBooking(booking);
          setStep({ name: 'done', booking, email });
        }}
        onSlotLost={() => {
          setHasLostSlot(true);
          setStep({ name: 'day' });
          reload();
        }}
      />
    );
  }

  // A chosen day that filled up meanwhile sends the visitor back to the calendar.
  if (step.name === 'time' && availableDays.has(step.day)) {
    return (
      <View style={{ gap: 0.9 * rem }}>
        <BackRow label={formatLongDay(step.day, i18n.language)} onPress={() => setStep({ name: 'day' })} />
        <TimeSlotList slots={slotsByDay.get(step.day) ?? []} timeZone={timeZone} onSelect={(slot) => setStep({ name: 'details', slot })} />
        {timeZoneNote}
      </View>
    );
  }

  let body;
  if (state.status === 'loading') {
    body = (
      <View accessibilityRole="progressbar" accessibilityLabel={t('booking.loading')} style={{ gap: 0.8 * rem }}>
        <Skeleton style={{ height: 2.2 * rem }} radius={0.6} />
        <Skeleton style={{ height: 15 * rem }} radius={1} />
      </View>
    );
  } else if (state.status === 'error') {
    body = (
      <View style={{ gap: rem, alignItems: 'flex-start' }}>
        <BookingNotice message={t('booking.errors.load')} />
        <PillButton label={t('booking.retry')} variant="light" onPress={reload} />
      </View>
    );
  } else if (!firstDay || !lastDay || !month) {
    body = <BookingNotice tone="info" message={t('booking.empty')} />;
  } else {
    body = (
      <BookingCalendar
        month={month}
        minMonth={toMonthKey(firstDay)}
        maxMonth={toMonthKey(lastDay)}
        onMonthChange={setChosenMonth}
        availableDays={availableDays}
        selectedDay={null}
        onSelectDay={(day) => {
          setHasLostSlot(false);
          setStep({ name: 'time', day });
        }}
      />
    );
  }

  return (
    <View style={{ gap: 0.9 * rem }}>
      {upcoming && (
        <UpcomingBookingCard
          booking={upcoming}
          timeZone={timeZone}
          onHide={() => {
            forgetBooking();
            setUpcoming(null);
          }}
        />
      )}
      {/* The card takes the intro's place: the contact box has a fixed height on desktop. */}
      {!upcoming && <AppText variant="bodyMedium">{t('booking.intro', { minutes: availability?.slotMinutes ?? 30 })}</AppText>}
      {hasLostSlot && <BookingNotice message={t('booking.errors.slot_taken')} />}
      {body}
      {timeZoneNote}
    </View>
  );
}
