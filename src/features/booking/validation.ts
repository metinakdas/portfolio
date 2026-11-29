import { EMAIL_PATTERN } from '@/features/contact/validation';

import { MAX_NOTES_LENGTH } from './config';

export interface BookingFormValues {
  name: string;
  email: string;
  notes: string;
  /** Honeypot, hidden from people. */
  website: string;
}

export type BookingFormErrorKey = 'required' | 'email' | 'notesLength';
export type BookingFormErrors = Partial<Record<keyof BookingFormValues, BookingFormErrorKey>>;

export const EMPTY_BOOKING_FORM: BookingFormValues = { name: '', email: '', notes: '', website: '' };

export const validateBookingForm = (values: BookingFormValues): BookingFormErrors => {
  const errors: BookingFormErrors = {};
  if (!values.name.trim()) errors.name = 'required';

  const email = values.email.trim();
  if (!email) errors.email = 'required';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'email';

  if (values.notes.trim().length > MAX_NOTES_LENGTH) errors.notes = 'notesLength';
  return errors;
};
