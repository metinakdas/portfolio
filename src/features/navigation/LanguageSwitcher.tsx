import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { colors, fonts, radius } from '@/constants/theme';
import { SUPPORTED_LANGUAGES, changeLanguage, getCurrentLanguage, type AppLanguage } from '@/i18n';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const currentLanguage = getCurrentLanguage();

  const handleSelect = (language: AppLanguage) => {
    if (language !== currentLanguage) {
      void changeLanguage(language);
    }
  };

  return (
    <View style={styles.container} accessibilityRole="radiogroup" accessibilityLabel={t('nav.language')}>
      {SUPPORTED_LANGUAGES.map((language) => {
        const isActive = language === currentLanguage;
        return (
          <Pressable
            key={language}
            accessibilityRole="radio"
            accessibilityState={{ checked: isActive }}
            accessibilityLabel={language.toUpperCase()}
            onPress={() => handleSelect(language)}
            style={[styles.option, isActive && styles.optionActive]}
          >
            <AppText style={[styles.label, isActive && styles.labelActive]}>{language.toUpperCase()}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    boxShadow: `1px 3px 0px 0px ${colors.ink}`,
  },
  option: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
  },
  optionActive: {
    backgroundColor: colors.ink,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    color: colors.ink,
  },
  labelActive: {
    color: colors.paper,
  },
});
