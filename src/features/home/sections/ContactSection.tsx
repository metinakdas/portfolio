import * as Linking from 'expo-linking';
import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ContactScene } from '@/components/illustrations/ContactScene';
import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { Section } from '@/components/ui/Section';
import { ShadowCard } from '@/components/ui/ShadowCard';
import { Sticker } from '@/components/ui/Sticker';
import { CONTACT_EMAIL } from '@/constants/links';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { SocialButton } from '@/features/navigation/SocialButton';
import { useBreakpoint } from '@/hooks/useBreakpoint';

type FieldName = 'name' | 'email' | 'message';
type FormValues = Record<FieldName, string>;
type FormErrorKey = 'contact.errors.nameRequired' | 'contact.errors.emailInvalid' | 'contact.errors.messageRequired';
type FormErrors = Partial<Record<FieldName, FormErrorKey>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INITIAL_VALUES: FormValues = { name: '', email: '', message: '' };

const validate = (values: FormValues): FormErrors => {
  const errors: FormErrors = {};
  if (!values.name.trim()) {
    errors.name = 'contact.errors.nameRequired';
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'contact.errors.emailInvalid';
  }
  if (!values.message.trim()) {
    errors.message = 'contact.errors.messageRequired';
  }
  return errors;
};

interface FormFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

function FormField({ label, error, style, ...inputProps }: FormFieldProps) {
  return (
    <View style={styles.field}>
      <AppText style={styles.fieldLabel}>{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, error ? styles.inputInvalid : undefined, style]}
        {...inputProps}
      />
      {error ? <AppText style={styles.fieldError}>{error}</AppText> : null}
    </View>
  );
}

export function ContactSection() {
  const { t } = useTranslation();
  const { isDesktop, isMobile } = useBreakpoint();
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleChange = (field: FieldName) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = () => {
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    // No backend yet: hand the message over to the visitor's own mail client.
    const subject = encodeURIComponent(t('contact.mailSubject', { name: values.name.trim() }));
    const body = encodeURIComponent(`${values.message.trim()}\n\n${values.name.trim()}\n${values.email.trim()}`);
    void Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`);
  };

  return (
    <Section id="contact">
      <View style={[styles.layout, !isDesktop && styles.layoutStacked]}>
        <ShadowCard shadowColor={colors.lime} style={[styles.formCard, !isDesktop && styles.fullWidth]}>
          <AppText variant="h3" accessibilityRole="header" style={isMobile && styles.titleMobile}>
            {t('contact.title')}
          </AppText>
          <AppText style={styles.subtitle}>{t('contact.subtitle')}</AppText>

          <FormField
            label={t('contact.nameLabel')}
            placeholder={t('contact.namePlaceholder')}
            value={values.name}
            onChangeText={handleChange('name')}
            error={errors.name && t(errors.name)}
            autoComplete="name"
          />
          <FormField
            label={t('contact.emailLabel')}
            placeholder={t('contact.emailPlaceholder')}
            value={values.email}
            onChangeText={handleChange('email')}
            error={errors.email && t(errors.email)}
            autoComplete="email"
            autoCapitalize="none"
            keyboardType="email-address"
            inputMode="email"
          />
          <FormField
            label={t('contact.messageLabel')}
            placeholder={t('contact.messagePlaceholder')}
            value={values.message}
            onChangeText={handleChange('message')}
            error={errors.message && t(errors.message)}
            multiline
            numberOfLines={5}
            style={styles.messageInput}
          />

          <PillButton label={t('contact.submit')} variant="solid" onPress={handleSubmit} style={styles.submit} />
        </ShadowCard>

        <View style={[styles.sceneColumn, !isDesktop && styles.fullWidth]}>
          <Sticker label={t('contact.sticker')} rotation={-8} variant="accent" style={styles.sticker} />
          <ContactScene />
          <View style={styles.social}>
            <SocialButton id="linkedin" label={t('contact.social.linkedin')} size={56} />
            <SocialButton id="email" label={t('contact.social.email')} size={56} />
          </View>
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  layout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxl,
  },
  layoutStacked: {
    flexDirection: 'column',
    gap: spacing.xl,
  },
  fullWidth: {
    width: '100%',
    maxWidth: '100%',
    flex: 0,
  },
  formCard: {
    flex: 1,
    maxWidth: 520,
  },
  titleMobile: {
    fontSize: 24,
    lineHeight: 30,
  },
  subtitle: {
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    fontSize: 15,
    lineHeight: 21,
  },
  field: {
    marginTop: spacing.md,
  },
  fieldLabel: {
    marginBottom: 6,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 18,
  },
  input: {
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radius.md,
    backgroundColor: colors.paper,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.text,
  },
  inputInvalid: {
    borderColor: colors.error,
  },
  messageInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  fieldError: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 17,
    color: colors.error,
  },
  submit: {
    marginTop: spacing.lg,
  },
  sceneColumn: {
    flex: 1,
    alignItems: 'center',
  },
  sticker: {
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  social: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
});
