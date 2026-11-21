import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { SECTION_IDS, type SectionId } from '@/constants/sections';
import { colors, fonts, layout, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useScroll } from '@/providers/ScrollProvider';

import { LanguageSwitcher } from './LanguageSwitcher';
import { SocialButton } from './SocialButton';

interface HoverState {
  pressed: boolean;
  hovered?: boolean;
}

export function Navbar() {
  const { t } = useTranslation();
  const { isDesktop } = useBreakpoint();
  const { scrollToSection, scrollToTop } = useScroll();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavigate = (id: SectionId) => {
    setIsMenuOpen(false);
    scrollToSection(id);
  };

  const handleLogoPress = () => {
    setIsMenuOpen(false);
    scrollToTop();
  };

  const navLinks = SECTION_IDS.map((id) => (
    <Pressable key={id} accessibilityRole="link" onPress={() => handleNavigate(id)} style={styles.navLink}>
      {(state) => (
        <AppText variant="label" style={(state as HoverState).hovered && styles.navLabelHovered}>
          {t(`nav.${id}`)}
        </AppText>
      )}
    </Pressable>
  ));

  return (
    <View style={styles.wrapper}>
      <View style={styles.bar}>
        <Pressable accessibilityRole="link" accessibilityLabel="Metin Akdaş" onPress={handleLogoPress} style={styles.logo}>
          <AppText style={styles.logoText}>MA</AppText>
          <View style={styles.logoDot} />
        </Pressable>

        {isDesktop && <View style={styles.links}>{navLinks}</View>}

        <View style={styles.actions}>
          <LanguageSwitcher />
          {isDesktop ? (
            <>
              <SocialButton id="linkedin" label={t('contact.social.linkedin')} />
              <SocialButton id="email" label={t('contact.social.email')} />
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('nav.menu')}
              accessibilityState={{ expanded: isMenuOpen }}
              onPress={() => setIsMenuOpen((isOpen) => !isOpen)}
              style={styles.menuButton}
            >
              <View style={styles.menuLine} />
              <View style={styles.menuLine} />
              <View style={styles.menuLine} />
            </Pressable>
          )}
        </View>
      </View>

      {!isDesktop && isMenuOpen && (
        <View style={styles.dropdown}>
          {navLinks}
          <View style={styles.dropdownSocial}>
            <SocialButton id="linkedin" label={t('contact.social.linkedin')} />
            <SocialButton id="email" label={t('contact.social.email')} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    zIndex: 10,
    alignItems: 'center',
    backgroundColor: colors.paper,
  },
  bar: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 160,
    height: layout.navbarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 14,
    transform: [{ rotate: '-4deg' }],
    boxShadow: `2px 3px 0px 0px ${colors.ink}`,
    backgroundColor: colors.paper,
  },
  logoText: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    color: colors.ink,
  },
  logoDot: {
    width: 8,
    height: 8,
    marginLeft: 2,
    marginBottom: 6,
    borderRadius: 4,
    backgroundColor: colors.lime,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  links: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
  },
  navLink: {
    paddingVertical: spacing.sm,
  },
  navLabelHovered: {
    textDecorationLine: 'underline',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  menuButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    boxShadow: `1px 3px 0px 0px ${colors.ink}`,
  },
  menuLine: {
    width: 18,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.ink,
  },
  dropdown: {
    position: 'absolute',
    top: layout.navbarHeight,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    backgroundColor: colors.paper,
    borderBottomWidth: 2,
    borderColor: colors.ink,
  },
  dropdownSocial: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
