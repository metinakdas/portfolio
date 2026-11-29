import type { ReactNode } from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { SOCIAL_LINKS } from '@/constants/links';
import { fonts } from '@/constants/theme';
import { IS_BOOKING_ENABLED } from '@/features/booking/config';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { SUPPORTED_LANGUAGES } from '@/i18n';
import { linkProps } from '@/utils/openLink';

import { useLanguageRadio } from './useLanguageRadio';

/** Palette of the desktop navbar mockup. */
const INK = '#111111';
const PAPER = '#ffffff';
const HOVER = '#F4F4EF';
const LIME = '#D7F75B';

const isHovered = (state: unknown) => Boolean((state as { hovered?: boolean }).hovered);

function GithubGlyph() {
  const line = { stroke: INK, strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" aria-hidden>
      <Circle cx={6} cy={5} r={2.2} {...line} />
      <Circle cx={6} cy={19} r={2.2} {...line} />
      <Circle cx={18} cy={7} r={2.2} {...line} />
      <Path d="M6 7.2v9.6M18 9.2c0 5-6 4-12 7.6" {...line} />
    </Svg>
  );
}

function CalendarGlyph() {
  return (
    <Svg width={17} height={17} viewBox="0 0 24 24" aria-hidden>
      <Rect x={3} y={5} width={18} height={16} rx={3} stroke={LIME} strokeWidth={2.4} fill="none" />
      <Path d="M3 10h18M8 3v4M16 3v4" stroke={LIME} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function MailGlyph() {
  return (
    <Svg width={17} height={17} viewBox="0 0 24 24" aria-hidden>
      <Rect x={3} y={5} width={18} height={14} rx={2} stroke={LIME} strokeWidth={2.4} fill="none" />
      <Path d="M3 7l9 6 9-6" stroke={LIME} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/**
 * Round profile buttons (lime on hover), the TR/EN pill and the black call to
 * action. It reads "book a call" when the booking calendar is set up, and the
 * usual "contact me" otherwise, so it never promises a calendar that is not there.
 */
export function NavActions({ onContact, ctaEyes }: { onContact: () => void; /** Drawn peeking over the call to action's top edge. */ ctaEyes?: ReactNode }) {
  const { t } = useTranslation();
  const { rem, width } = useBreakpoint();
  const languages = [...SUPPORTED_LANGUAGES].sort((a, b) => Number(b === 'tr') - Number(a === 'tr'));
  const { current, radioProps } = useLanguageRadio(languages);
  const text = Math.max(0.94 * rem, 12);
  // On narrow desktops the profiles step aside for the menu links (they are also in the contact section).
  const showsProfiles = width >= 1280;
  const round = (state: unknown): ViewStyle => ({
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: INK,
    borderRadius: 999,
    backgroundColor: isHovered(state) ? LIME : PAPER,
  });

  return (
    <View
      style={{
        flexShrink: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {showsProfiles && (
        <>
          <Pressable {...linkProps(SOCIAL_LINKS.linkedin)} accessibilityLabel={t('social.linkedin')} style={round}>
            <AppText
              aria-hidden
              style={{
                fontFamily: fonts.bold,
                fontSize: 16,
                lineHeight: 19,
                color: INK,
              }}
            >
              in
            </AppText>
          </Pressable>
          <Pressable {...linkProps(SOCIAL_LINKS.github)} accessibilityLabel={t('social.github')} style={round}>
            <GithubGlyph />
          </Pressable>
        </>
      )}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('nav.language')}
        style={{
          flexDirection: 'row',
          marginLeft: 4,
          padding: 3,
          borderWidth: 2.5,
          borderColor: INK,
          borderRadius: 999,
          backgroundColor: PAPER,
        }}
      >
        {languages.map((language) => {
          const isActive = language === current;
          return (
            <Pressable
              key={language}
              {...radioProps(language)}
              style={(state) => ({
                height: 36,
                minWidth: 40,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 11,
                borderRadius: 999,
                backgroundColor: isActive ? INK : isHovered(state) ? HOVER : 'transparent',
              })}
            >
              <AppText
                style={{
                  fontFamily: fonts.bold,
                  fontSize: 13,
                  lineHeight: 16,
                  color: isActive ? PAPER : INK,
                }}
              >
                {language.toUpperCase()}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onContact}
        style={(state) =>
          ({
            marginLeft: 10,
            height: Math.max(2.875 * rem, 42),
            flexDirection: 'row',
            alignItems: 'center',
            gap: 9,
            paddingHorizontal: Math.max(1.25 * rem, 14),
            borderWidth: 2.5,
            borderColor: INK,
            borderRadius: 999,
            backgroundColor: INK,
            boxShadow: isHovered(state) ? `5px 6px 0px 0px ${LIME}, 5px 6px 0px 2.5px ${INK}` : `3px 4px 0px 0px ${LIME}, 3px 4px 0px 2.5px ${INK}`,
            transform: isHovered(state) ? [{ translateX: -2 }, { translateY: -2 }] : [],
            transitionProperty: 'transform, box-shadow',
            transitionDuration: '150ms',
          }) as ViewStyle
        }
      >
        {ctaEyes ? <View style={{ position: 'absolute', left: 14, top: -17, pointerEvents: 'none' }}>{ctaEyes}</View> : null}
        {IS_BOOKING_ENABLED ? <CalendarGlyph /> : <MailGlyph />}
        <AppText
          numberOfLines={1}
          style={{
            fontFamily: fonts.bold,
            fontSize: text,
            lineHeight: text * 1.2,
            color: PAPER,
          }}
        >
          {IS_BOOKING_ENABLED ? t('nav.bookCall') : t('hero.primaryAction')}
        </AppText>
      </Pressable>
    </View>
  );
}
