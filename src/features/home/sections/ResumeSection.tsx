import { useState, type PropsWithChildren } from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path, Rect } from 'react-native-svg';

import { images } from '@/assets/images';
import { AppText } from '@/components/ui/AppText';
import { Decor } from '@/components/ui/Decor';
import { RevealText } from '@/components/ui/RevealText';
import { Section } from '@/components/ui/Section';
import { breakpoints, colors, fonts } from '@/constants/theme';
import { PROJECTS_TITLE_DECORATIONS } from '@/data/headingDecorations';
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS, type Achievement, type AchievementCategory } from '@/data/resume';
import { useBreakpoint } from '@/hooks/useBreakpoint';

/** Content width (rem) on desktop and mobile. */
const WIDTH = { desktop: 78, mobile: 21.63 } as const;
/** Width (rem) of the language column on desktop. */
const SIDE_WIDTH = 18.75;
const MUTED = '#5b6070';
const CATEGORY_ORDER: readonly AchievementCategory[] = ['security', 'software', 'ai', 'business'];

type Filter = AchievementCategory | 'all';

/** How far (rem) the coloured card sits behind the front card: x, y. */
const SINK = { x: 0.45, y: 0.55 } as const;

/**
 * A card over a coloured, outlined offset card, like the project cards: on
 * hover (desktop) the front card slides down onto it, as if pressed.
 */
function SinkCard({ accent, style, children }: PropsWithChildren<{ accent: string; style?: ViewStyle }>) {
  const { rem, width: windowWidth } = useBreakpoint();
  const [isHovered, setIsHovered] = useState(false);
  const isPressed = isHovered && windowWidth >= breakpoints.tablet;
  const radius = 1.1 * rem;

  return (
    <Pressable accessible={false} tabIndex={-1} onHoverIn={() => setIsHovered(true)} onHoverOut={() => setIsHovered(false)} style={[{ cursor: 'auto' } as ViewStyle, style]}>
      <View
        style={{
          position: 'absolute',
          top: SINK.y * rem,
          left: SINK.x * rem,
          width: '100%',
          height: '100%',
          backgroundColor: accent,
          borderWidth: 3,
          borderColor: colors.black,
          borderRadius: radius,
        }}
      />
      <View
        style={
          {
            flex: 1,
            borderWidth: 3,
            borderColor: colors.black,
            borderRadius: radius,
            transform: [{ translateX: isPressed ? SINK.x * rem : 0 }, { translateY: isPressed ? SINK.y * rem : 0 }],
            transitionProperty: 'transform',
            transitionDuration: '300ms',
          } as ViewStyle
        }
      >
        {children}
      </View>
    </Pressable>
  );
}

/** Category filter pill; the selected one is filled black. */
function FilterChip({ label, paper, isSelected, onPress }: { label: string; paper: string; isSelected: boolean; onPress: () => void }) {
  const { rem } = useBreakpoint();
  return (
    <Pressable
      accessibilityRole="button"
      aria-pressed={isSelected}
      onPress={onPress}
      style={(state) => {
        const isHovered = Boolean((state as { hovered?: boolean }).hovered);
        return {
          paddingVertical: 0.45 * rem,
          paddingHorizontal: rem,
          borderWidth: 2.5,
          borderColor: colors.black,
          borderRadius: 999,
          backgroundColor: isSelected ? colors.ink : paper,
          // A hard shadow that the chip sinks into on hover, like the site's buttons.
          boxShadow: isHovered ? 'none' : `2px 3px 0px 0px ${colors.black}`,
          transform: [{ translateX: isHovered ? 2 : 0 }, { translateY: isHovered ? 3 : 0 }],
          transitionProperty: 'transform, box-shadow',
          transitionDuration: '200ms',
        } as ViewStyle;
      }}
    >
      <AppText
        style={{
          fontFamily: fonts.bold,
          fontSize: 0.875 * rem,
          lineHeight: 1.1 * rem,
          color: isSelected ? colors.white : colors.black,
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

/** One certificate as an unlocked achievement card. */
function AchievementCard({ achievement, width }: { achievement: Achievement; width: number }) {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const { paper, shadow } = ACHIEVEMENT_CATEGORIES[achievement.category];
  const badge = (isMobile ? 3.1 : 3.9) * rem;
  const markSize = (achievement.mark.length > 3 ? 0.21 : achievement.mark.length > 2 ? 0.26 : 0.32) * badge;

  return (
    <SinkCard accent={shadow} style={{ width }}>
      <View
        style={{
          flex: 1,
          gap: 0.6 * rem,
          padding: (isMobile ? 0.85 : 1.1) * rem,
          borderRadius: rem,
          backgroundColor: colors.white,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <View
            style={{
              width: badge,
              height: badge,
              borderRadius: badge,
              borderWidth: 3,
              borderColor: colors.black,
              backgroundColor: paper,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText
              style={{
                // A badge glyph, not text to copy.
                userSelect: 'none',
                fontFamily: fonts.display,
                fontSize: markSize,
                lineHeight: markSize * 1.15,
                color: colors.black,
              }}
            >
              {achievement.mark}
            </AppText>
          </View>
          <View
            style={{
              paddingVertical: 0.2 * rem,
              paddingHorizontal: 0.5 * rem,
              borderWidth: 2,
              borderColor: colors.black,
              borderRadius: 999,
              backgroundColor: colors.lime,
            }}
          >
            <AppText
              style={{
                // The "unlocked" tag repeats on every card: a badge, not content.
                userSelect: 'none',
                fontFamily: fonts.bold,
                fontSize: 0.6 * rem,
                lineHeight: 0.75 * rem,
                letterSpacing: 1,
                color: colors.black,
              }}
            >
              {t('resume.unlocked')}
            </AppText>
          </View>
        </View>
        <AppText
          style={{
            fontFamily: fonts.bold,
            fontSize: (isMobile ? 0.95 : 1.06) * rem,
            lineHeight: (isMobile ? 1.15 : 1.3) * rem,
            color: colors.black,
          }}
        >
          {t(`resume.achievements.${achievement.id}.name`)}
        </AppText>
        <AppText
          style={{
            marginTop: 'auto',
            fontFamily: fonts.semiBold,
            fontSize: (isMobile ? 0.75 : 0.82) * rem,
            lineHeight: (isMobile ? 0.95 : 1.05) * rem,
            color: MUTED,
          }}
        >
          {t(`resume.achievements.${achievement.id}.meta`)}
        </AppText>
      </View>
    </SinkCard>
  );
}

/** Three-step level bar (beginner, intermediate, advanced). */
function LevelBar({ filled, color }: { filled: number; color: string }) {
  const { rem } = useBreakpoint();
  return (
    <View style={{ flexDirection: 'row', gap: 0.38 * rem }}>
      {[0, 1, 2].map((step) => (
        <View
          key={step}
          style={{
            flex: 1,
            height: 0.9 * rem,
            borderWidth: 2.5,
            borderColor: colors.black,
            borderRadius: 0.5 * rem,
            backgroundColor: step < filled ? color : colors.white,
          }}
        />
      ))}
    </View>
  );
}

/** The language card: English with its level, Turkish as the native language. */
function LanguageCard() {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const ink = '#1a3a5c';

  return (
    <SinkCard accent={colors.cardBlue}>
      <View
        style={{
          padding: 1.4 * rem,
          borderRadius: rem,
          backgroundColor: colors.skySoft,
        }}
      >
        <AppText
          style={{
            fontFamily: fonts.bold,
            fontSize: 0.75 * rem,
            lineHeight: 0.9 * rem,
            letterSpacing: 2,
            color: ink,
          }}
        >
          {t('resume.language.label')}
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 0.9 * rem,
            marginTop: 0.9 * rem,
          }}
        >
          <View
            style={{
              width: 3.6 * rem,
              height: 3.6 * rem,
              borderRadius: 0.9 * rem,
              borderWidth: 3,
              borderColor: colors.black,
              backgroundColor: colors.white,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText
              style={{
                fontFamily: fonts.display,
                fontSize: 1.35 * rem,
                lineHeight: 1.6 * rem,
                color: colors.black,
              }}
            >
              EN
            </AppText>
          </View>
          <View>
            <AppText
              style={{
                fontFamily: fonts.bold,
                fontSize: 1.5 * rem,
                lineHeight: 1.8 * rem,
                color: colors.black,
              }}
            >
              {t('resume.language.english')}
            </AppText>
            <AppText
              style={{
                fontFamily: fonts.bold,
                fontSize: 0.875 * rem,
                lineHeight: 1.1 * rem,
                color: ink,
              }}
            >
              {t('resume.language.intermediate')}
            </AppText>
          </View>
        </View>
        <View style={{ marginTop: 1.1 * rem }}>
          <LevelBar filled={2} color={colors.cardBlue} />
        </View>
        <View style={{ flexDirection: 'row', marginTop: 0.4 * rem }}>
          {(['beginner', 'intermediate', 'advanced'] as const).map((step) => (
            <AppText
              key={step}
              style={{
                flex: 1,
                fontFamily: fonts.bold,
                fontSize: 0.72 * rem,
                lineHeight: 0.9 * rem,
                color: ink,
              }}
            >
              {t(`resume.language.${step}`)}
            </AppText>
          ))}
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: rem,
            paddingTop: 0.9 * rem,
            borderTopWidth: 2,
            borderStyle: 'dashed',
            borderColor: colors.black,
          }}
        >
          <AppText
            style={{
              fontFamily: fonts.bold,
              fontSize: 0.875 * rem,
              lineHeight: 1.1 * rem,
              color: colors.black,
            }}
          >
            {t('resume.language.turkish')}
          </AppText>
          <AppText
            style={{
              fontFamily: fonts.bold,
              fontSize: 0.875 * rem,
              lineHeight: 1.1 * rem,
              color: ink,
            }}
          >
            {t('resume.language.native')}
          </AppText>
        </View>
      </View>
    </SinkCard>
  );
}

/** A locked card: the next achievement is still to come. */
function NextCard({ style }: { style?: ViewStyle }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  return (
    <View
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5 * rem,
          padding: 1.4 * rem,
          borderWidth: 3,
          borderStyle: 'dashed',
          borderColor: '#9aa0ac',
          borderRadius: 1.1 * rem,
          backgroundColor: colors.surface,
        },
        style,
      ]}
    >
      <Svg width={2.1 * rem} height={2.1 * rem} viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <Rect x={5} y={11} width={14} height={10} rx={2} />
        <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </Svg>
      <AppText
        style={{
          fontFamily: fonts.bold,
          fontSize: rem,
          lineHeight: 1.25 * rem,
          color: '#3d4250',
          textAlign: 'center',
        }}
      >
        {t('resume.next.title')}
      </AppText>
      <AppText
        style={{
          fontFamily: fonts.hand,
          fontSize: 1.5 * rem,
          lineHeight: 1.6 * rem,
          color: MUTED,
          textAlign: 'center',
        }}
      >
        {t('resume.next.note')}
      </AppText>
    </View>
  );
}

/**
 * Certificates as unlocked achievements, like a game's achievement list:
 * filter by track, plus the language skill and a locked card for the next one.
 */
export function ResumeSection() {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const [filter, setFilter] = useState<Filter>('all');
  const width = (isMobile ? WIDTH.mobile : WIDTH.desktop) * rem;
  const columns = isMobile ? 2 : 4;
  const gridGap = (isMobile ? 0.9 : 1.4) * rem;
  const gridWidth = isMobile ? width : width - (SIDE_WIDTH + 2.5) * rem;
  const cardWidth = (gridWidth - gridGap * (columns - 1)) / columns;
  const shown = filter === 'all' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((achievement) => achievement.category === filter);
  const count = (category: AchievementCategory) => ACHIEVEMENTS.filter((achievement) => achievement.category === category).length;

  return (
    <Section
      id="resume"
      style={{
        paddingTop: (isMobile ? 3 : 6) * rem,
        paddingBottom: (isMobile ? 3 : 6) * rem,
      }}
    >
      {isMobile ? (
        <>
          <Decor source={images.decor.bricksSmall} x={9.6} y={1.2} w={2.13} h={1.52} />
          <Decor source={images.decor.dotMark} x={-11} y={8} w={0.63} h={1.18} />
        </>
      ) : (
        <>
          <Decor source={images.decor.linesLeft} x={-54.69} y={5} w={11.44} h={2.37} />
          <Decor source={images.decor.bricksLarge} x={-48} y={30} w={9} h={7.06} />
          <Decor source={images.decor.squiggle} x={41} y={40} w={3.5} h={4.62} />
        </>
      )}

      <View style={{ width, alignSelf: 'center' }}>
        {/* Heading */}
        <View style={{ alignItems: isMobile ? 'center' : 'flex-start' }}>
          <View style={{ maxWidth: (isMobile ? WIDTH.mobile : 48) * rem }}>
            <RevealText text={t('resume.title')} variant="h2" decorations={PROJECTS_TITLE_DECORATIONS} style={{ textAlign: isMobile ? 'center' : 'left' }} />
            <AppText
              variant="bodyMedium"
              style={{
                marginTop: rem,
                textAlign: isMobile ? 'center' : 'left',
                color: colors.ink,
              }}
            >
              {t('resume.description')}
            </AppText>
          </View>
        </View>

        {/* Filters */}
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: isMobile ? 'center' : 'flex-start',
            gap: 0.7 * rem,
            marginTop: (isMobile ? 1.6 : 2) * rem,
          }}
        >
          <FilterChip label={`${t('resume.categories.all')} · ${ACHIEVEMENTS.length}`} paper={colors.white} isSelected={filter === 'all'} onPress={() => setFilter('all')} />
          {CATEGORY_ORDER.map((category) => (
            <FilterChip
              key={category}
              label={`${t(`resume.categories.${category}`)} · ${count(category)}`}
              paper={ACHIEVEMENT_CATEGORIES[category].paper}
              isSelected={filter === category}
              onPress={() => setFilter(filter === category ? 'all' : category)}
            />
          ))}
        </View>

        <View
          style={{
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: 'stretch',
            gap: (isMobile ? 1.6 : 2.5) * rem,
            marginTop: (isMobile ? 1.6 : 2) * rem,
          }}
        >
          <View
            style={{
              width: gridWidth,
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignContent: 'flex-start',
              gap: gridGap,
            }}
          >
            {shown.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} width={cardWidth} />
            ))}
          </View>
          <View
            style={{
              width: isMobile ? width : SIDE_WIDTH * rem,
              gap: (isMobile ? 1.2 : 1.4) * rem,
            }}
          >
            <LanguageCard />
            <NextCard style={isMobile ? undefined : { flex: 1 }} />
          </View>
        </View>
      </View>
    </Section>
  );
}
