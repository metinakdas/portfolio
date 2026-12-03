import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { colors } from '@/constants/theme';
import { FormField, TextField } from '@/features/contact/FormControls';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { getCurrentLanguage } from '@/i18n';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { trackEvent } from '@/utils/analytics';

import { bookingApi } from './bookingApi';
import { TURNSTILE_SITE_KEY } from './config';
import { BookingNotice } from './BookingNotice';
import { formatLongDay, toDayKey } from './time';
import { BookingError, type Booking, type BookingErrorCode, type IsoDateTime } from './types';
import { TurnstileWidget } from './TurnstileWidget';
import { useBookingTimeText } from './useBookingTimeText';
import { EMPTY_BOOKING_FORM, validateBookingForm, type BookingFormErrors, type BookingFormValues } from './validation';

interface BookingDetailsStepProps {
  slot: IsoDateTime;
  slotMinutes: number;
  timeZone: string;
  onBack: () => void;
  onBooked: (booking: Booking, email: string) => void;
  /** The slot was taken meanwhile: go back to the calendar with fresh slots. */
  onSlotLost: () => void;
}

/** Summary of the chosen slot plus the visitor's name, e-mail and agenda. */
export function BookingDetailsStep({ slot, slotMinutes, timeZone, onBack, onBooked, onSlotLost }: BookingDetailsStepProps) {
  const { t, i18n } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const { slotTime, ownerTimeLabel } = useBookingTimeText(timeZone);
  const [values, setValues] = useState<BookingFormValues>(EMPTY_BOOKING_FORM);
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const msUntilAllowed = useSubmitGuard();
  const [failure, setFailure] = useState<BookingErrorCode | null>(null);
  // Turnstile token (single use): the widget is rebuilt after every failed attempt for a fresh one.
  const turnstileToken = useRef('');
  const [turnstileRound, setTurnstileRound] = useState(0);

  const setField = (key: keyof BookingFormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const errorText = (key: keyof BookingFormValues) => {
    const error = errors[key];
    if (!error) return undefined;
    return error === 'notesLength' ? t('booking.errors.notesLength') : t(`contact.form.errors.${error}`);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    const nextErrors = validateBookingForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setFailure(null);
    const email = values.email.trim();
    try {
      // Sent too soon after the form appeared: hold it back (the button already shows it is busy).
      const wait = msUntilAllowed();
      if (wait > 0) {
        await new Promise((resolve) => setTimeout(resolve, wait));
      }
      // The bot check usually finishes in the background within a second or two.
      for (let waited = 0; TURNSTILE_SITE_KEY && !turnstileToken.current && waited < 8000; waited += 250) {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      if (TURNSTILE_SITE_KEY && !turnstileToken.current) {
        throw new BookingError('verification');
      }
      const booking = await bookingApi.createBooking({
        start: slot,
        name: values.name.trim(),
        email,
        notes: values.notes.trim(),
        language: getCurrentLanguage(),
        visitorTimeZone: timeZone,
        website: values.website,
        turnstileToken: turnstileToken.current,
      });
      trackEvent('Görüşme planlandı');
      onBooked(booking, email);
    } catch (error) {
      const code = error instanceof BookingError ? error.code : 'server';
      if (code === 'slot_taken') {
        onSlotLost();
        return;
      }
      setFailure(code);
      setIsSubmitting(false);
      turnstileToken.current = '';
      setTurnstileRound((round) => round + 1);
    }
  };

  return (
    <View style={{ gap: 0.9 * rem }}>
      <View
        style={{
          borderWidth: 2,
          borderColor: colors.black,
          borderRadius: 1.13 * rem,
          backgroundColor: colors.mint,
          paddingVertical: 0.75 * rem,
          paddingHorizontal: rem,
          gap: 0.25 * rem,
        }}
      >
        <AppText variant="body" style={{ color: colors.black, textTransform: 'capitalize' }}>
          {formatLongDay(toDayKey(slot, timeZone), i18n.language)} · {slotTime(slot)}
        </AppText>
        <AppText variant="small">{[ownerTimeLabel(slot), t('booking.summary', { minutes: slotMinutes })].filter(Boolean).join(' · ')}</AppText>
      </View>

      <View style={{ gap: 0.75 * rem }}>
        <FormField label={t('contact.form.name')} isRequired error={errorText('name')}>
          <TextField
            isRequired
            value={values.name}
            onChangeText={(text) => setField('name', text)}
            placeholder={t('contact.form.namePlaceholder')}
            hasError={Boolean(errors.name)}
            autoComplete="name"
            accessibilityLabel={t('contact.form.name')}
          />
        </FormField>
        <FormField label={t('contact.form.email')} isRequired error={errorText('email')}>
          <TextField
            isRequired
            value={values.email}
            onChangeText={(text) => setField('email', text)}
            placeholder={t('contact.form.emailPlaceholder')}
            hasError={Boolean(errors.email)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            accessibilityLabel={t('contact.form.email')}
          />
        </FormField>
      </View>

      <FormField label={t('booking.notes')} error={errorText('notes')}>
        <TextField
          value={values.notes}
          onChangeText={(text) => setField('notes', text)}
          placeholder={t('booking.notesPlaceholder')}
          hasError={Boolean(errors.notes)}
          isMultiline
          // Shorter on desktop, where the card has a fixed height and the privacy note sits below the buttons.
          style={{ height: (isMobile ? 5 : 3.8) * rem }}
          accessibilityLabel={t('booking.notes')}
        />
      </FormField>

      {/* Honeypot: hidden from people and screen readers, bots tend to fill it. */}
      <View style={{ display: 'none' }} aria-hidden>
        <TextField value={values.website} onChangeText={(text) => setField('website', text)} tabIndex={-1} autoComplete="off" />
      </View>

      <TurnstileWidget
        key={turnstileRound}
        onToken={(token) => {
          turnstileToken.current = token;
        }}
      />

      {failure && <BookingNotice message={t(`booking.errors.${failure}`)} />}

      <View style={{ flexDirection: 'row', gap: 0.75 * rem, marginTop: 0.3 * rem }}>
        <PillButton label={t('booking.back')} variant="light" size="small" onPress={onBack} disabled={isSubmitting} style={{ flexShrink: 0, paddingHorizontal: 1.4 * rem }} />
        <PillButton
          label={isSubmitting ? t('booking.submitting') : t('booking.confirm')}
          size="small"
          variant="dark"
          onPress={() => void handleSubmit()}
          disabled={isSubmitting}
          accessibilityState={{ busy: isSubmitting }}
          style={{ flex: 1, opacity: isSubmitting ? 0.7 : 1 }}
        />
      </View>

      {/* What happens to the data typed in (KVKK / GDPR notice). */}
      <AppText variant="small" style={{ color: colors.grayText }}>
        {t('booking.privacy')}
      </AppText>
    </View>
  );
}
