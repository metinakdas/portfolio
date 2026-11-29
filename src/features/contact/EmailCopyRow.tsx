import { useEffect, useState } from 'react';
import { Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { CONTACT_EMAIL } from '@/constants/links';
import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { UNSELECTABLE } from '@/utils/layout';

type CopyState = 'idle' | 'copied' | 'failed';

/** How long the "copied" note stays (ms). */
const NOTE_DURATION = 2200;

const canCopy = Platform.OS === 'web' && typeof navigator !== 'undefined' && Boolean(navigator.clipboard);

/**
 * The e-mail address as plain, selectable text with a one-tap copy button, for
 * visitors who would rather write from their own mail than fill in the form.
 * The result is announced to screen readers; where the clipboard is not
 * available (native) only the address shows.
 */
export function EmailCopyRow({ style }: { style?: StyleProp<ViewStyle> }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    if (state === 'idle') {
      return;
    }
    const timer = setTimeout(() => setState('idle'), NOTE_DURATION);
    return () => clearTimeout(timer);
  }, [state]);

  const handleCopy = () => {
    navigator.clipboard.writeText(CONTACT_EMAIL).then(
      () => setState('copied'),
      () => setState('failed'),
    );
  };

  const label = state === 'copied' ? t('contact.email.copied') : state === 'failed' ? t('contact.email.copyFailed') : t('contact.email.copy');

  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 0.6 * rem }, style]}>
      <AppText variant="small" style={{ color: colors.grayText }}>
        {t('contact.email.orWrite')}
      </AppText>
      <AppText variant="small" style={{ fontFamily: fonts.bold, color: colors.black }}>
        {CONTACT_EMAIL}
      </AppText>
      {canCopy && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('contact.email.copy')}
          onPress={handleCopy}
          style={(pressable) => [
            {
              paddingVertical: 0.2 * rem,
              paddingHorizontal: 0.7 * rem,
              borderRadius: 2 * rem,
              borderWidth: 2,
              borderColor: colors.black,
              backgroundColor: state === 'copied' ? colors.limeSoft : (pressable as { hovered?: boolean }).hovered ? colors.butterSoft : colors.white,
            },
            UNSELECTABLE,
          ]}
        >
          <AppText accessibilityLiveRegion="polite" style={{ fontFamily: fonts.bold, fontSize: 0.8 * rem, lineHeight: 1.1 * rem, color: colors.black }}>
            {label}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}
