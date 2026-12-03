import { useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PillButton } from '@/components/ui/PillButton';
import { CONTACT_EMAIL } from '@/constants/links';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { usePopup } from '@/providers/PopupProvider';
import { trackEvent } from '@/utils/analytics';
import { openLink } from '@/utils/openLink';

import { EmailCopyRow } from './EmailCopyRow';
import { FormField, SelectField, TextField } from './FormControls';
import {
  EMPTY_CONTACT_FORM,
  TOPIC_OPTIONS,
  validateContactForm,
  type TopicOption,
  type ContactFormErrors,
  type ContactFormValues,
} from './validation';

/** Submissions closer together than this (ms) are one double click, not two messages. */
const RESEND_GAP = 1500;

export interface ContactFormProps {
  /** The popup version also asks what the message is about. */
  withTopic?: boolean;
  /** Lay the short fields out in two columns (order popup on wide screens). */
  isTwoColumn?: boolean;
  /** Topic picked in advance (e.g. "meeting request" from the booking box). */
  initialTopic?: TopicOption;
}

/**
 * Contact form. There is no backend: a valid submission opens the visitor's
 * mail app with a message to Metin already written, then shows a popup
 * reminding them to press send.
 */
export function ContactForm({ withTopic = false, isTwoColumn = false, initialTopic }: ContactFormProps) {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const { openPopup } = usePopup();
  const [values, setValues] = useState<ContactFormValues>(() => ({ ...EMPTY_CONTACT_FORM, topic: initialTopic ?? null }));
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const lastSentAt = useRef(0);

  const setField = <K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const errorText = (key: keyof ContactFormValues) => {
    const error = errors[key];
    return error ? t(`contact.form.errors.${error}`) : undefined;
  };

  const handleSubmit = () => {
    // A second click before the form has cleared would open the mail app twice.
    if (Date.now() - lastSentAt.current < RESEND_GAP) {
      return;
    }
    const nextErrors = validateContactForm(values, withTopic);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    const lines: string[] = [];
    if (values.topic) lines.push(`${t('contact.form.topic')} ${t(`contact.form.topicOptions.${values.topic}`)}`);
    lines.push(`${t('contact.mail.from')} ${values.name.trim()} <${values.email.trim()}>`);
    if (values.profile.trim()) lines.push(`${t('contact.mail.profile')} ${values.profile.trim()}`);
    if (values.comments.trim()) lines.push('', values.comments.trim());
    const subject = t('contact.mail.subject', { name: values.name.trim() });
    const body = lines.join('\n');
    const url = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    lastSentAt.current = Date.now();
    trackEvent('Mesaj formu gönderildi');
    openLink(url);
    setValues(EMPTY_CONTACT_FORM);
    openPopup('thanks');
  };

  const gap = 0.75 * rem;
  // Rows stack upwards: the topic dropdown's open list must paint over the rows below it.
  const row = (left: ReactNode, right: ReactNode, zIndex = 1) =>
    isTwoColumn ? (
      <View style={{ flexDirection: 'row', gap: 1.4 * rem, zIndex }}>
        <View style={{ flex: 1 }}>{left}</View>
        <View style={{ flex: 1 }}>{right}</View>
      </View>
    ) : (
      <>
        {left}
        {right}
      </>
    );

  const topicField = withTopic ? (
    <FormField label={t('contact.form.topic')} isRequired isFilled={values.topic !== null} error={errorText('topic')} style={{ zIndex: 3 }}>
      <SelectField
        value={values.topic}
        options={TOPIC_OPTIONS}
        getLabel={(option) => t(`contact.form.topicOptions.${option}`)}
        placeholder={t('contact.form.topicPlaceholder')}
        onChange={(option) => setField('topic', option)}
        hasError={Boolean(errors.topic)}
        accessibilityLabel={t('contact.form.topic')}
      />
    </FormField>
  ) : null;

  const nameField = (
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
  );

  const emailField = (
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
  );

  const profileField = (
    <FormField label={t('contact.form.profile')} error={errorText('profile')}>
      <TextField
        value={values.profile}
        onChangeText={(text) => setField('profile', text)}
        placeholder={t('contact.form.profilePlaceholder')}
        hasError={Boolean(errors.profile)}
        autoCapitalize="none"
        accessibilityLabel={t('contact.form.profile')}
      />
    </FormField>
  );

  return (
    <View style={{ gap }}>
      {withTopic ? row(topicField, nameField, 3) : nameField}
      {row(emailField, profileField)}
      <FormField label={t('contact.form.comments')} error={errorText('comments')}>
        <TextField
          value={values.comments}
          onChangeText={(text) => setField('comments', text)}
          placeholder={t('contact.form.commentsPlaceholder')}
          hasError={Boolean(errors.comments)}
          isMultiline
          // The in-page form sits in a drawn frame of fixed height: a shorter box leaves room for the e-mail row below.
          style={withTopic ? undefined : { height: (isMobile ? 6.6 : 7.7) * rem }}
          accessibilityLabel={t('contact.form.comments')}
        />
      </FormField>
      <PillButton label={t('contact.form.submit')} variant="dark" onPress={handleSubmit} style={{ marginTop: 0.5 * rem }} />
      <EmailCopyRow style={{ justifyContent: 'center' }} />
    </View>
  );
}
