import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { SUPPORTED_LANGUAGES } from '@/i18n';

import { useLanguageRadio } from './useLanguageRadio';

/** TR / EN toggle styled like the design's outlined pills. */
export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const { current: currentLanguage, radioProps } = useLanguageRadio(SUPPORTED_LANGUAGES);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t('nav.language')}
      style={{
        flexDirection: 'row',
        padding: 0.19 * rem,
        borderRadius: 3.25 * rem,
        borderWidth: 1,
        borderColor: colors.black,
        backgroundColor: colors.white,
        boxShadow: `1px 3px 0px 0px ${colors.black}`,
      }}
    >
      {SUPPORTED_LANGUAGES.map((language) => {
        const isActive = language === currentLanguage;
        return (
          <Pressable
            key={language}
            {...radioProps(language)}
            style={{
              paddingVertical: 0.3 * rem,
              paddingHorizontal: 0.6 * rem,
              borderRadius: 3.25 * rem,
              backgroundColor: isActive ? colors.black : 'transparent',
            }}
          >
            <AppText
              style={{
                fontFamily: fonts.bold,
                fontSize: 0.8 * rem,
                lineHeight: rem,
                color: isActive ? colors.white : colors.black,
              }}
            >
              {language.toUpperCase()}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
