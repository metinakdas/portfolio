import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Section } from '@/components/ui/Section';
import { colors, fonts } from '@/constants/theme';
import { TECH_GROUPS, type Tech } from '@/data/techStack';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { UNSELECTABLE } from '@/utils/layout';

/** How long (ms) a tapped tile keeps its name visible on touch screens. */
const TAP_LABEL_DURATION = 1800;

/** One hand-drawn logo tile; on hover (or tap) it tilts, grows and shows its name in a bubble. */
function TechTile({ tech, size }: { tech: Tech; size: number }) {
  const { rem } = useBreakpoint();
  const [isHovered, setIsHovered] = useState(false);
  const [isTapped, setIsTapped] = useState(false);
  const isActive = isHovered || isTapped;

  useEffect(() => {
    if (!isTapped) {
      return;
    }
    const timer = setTimeout(() => setIsTapped(false), TAP_LABEL_DURATION);
    return () => clearTimeout(timer);
  }, [isTapped]);

  return (
    <Pressable
      accessibilityRole="image"
      // Not a Tab stop: it only shows its name on hover or tap (screen readers still get the name).
      {...({ tabIndex: -1 } as object)}
      accessibilityLabel={tech.name}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      onPress={() => setIsTapped(true)}
      style={{ width: size, height: size, cursor: 'default', zIndex: isActive ? 2 : 1 } as ViewStyle}
    >
      <Image
        accessibilityLabel=""
        source={tech.logo}
        contentFit="contain"
        // Small and always wanted: fetched with the shelf, not when scrolled near.
        loading="eager"
        style={
          {
            width: size,
            height: size,
            transform: [{ scale: isActive ? 1.12 : 1 }, { rotate: isActive ? '-6deg' : '0deg' }],
            transitionProperty: 'transform',
            transitionDuration: '250ms',
          } as object
        }
      />
      <View
        style={
          {
            position: 'absolute',
            bottom: size + 0.45 * rem,
            left: -3 * rem,
            right: -3 * rem,
            alignItems: 'center',
            opacity: isActive ? 1 : 0,
            transform: [{ translateY: isActive ? 0 : 0.4 * rem }],
            transitionProperty: 'opacity, transform',
            transitionDuration: '200ms',
            pointerEvents: 'none',
          } as ViewStyle
        }
      >
        <View
          style={{
            paddingVertical: 0.3 * rem,
            paddingHorizontal: 0.7 * rem,
            borderRadius: 2 * rem,
            backgroundColor: colors.black,
            boxShadow: `2px 2px 0px 0px ${colors.limeSoft}`,
          }}
        >
          <AppText numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: 0.8 * rem, color: colors.white }}>
            {tech.name}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

interface TechShelfProps {
  /** Tile edge (rem). */
  tile: number;
  /** Gaps between tiles (rem). */
  columnGap: number;
  rowGap: number;
  /** Space between two category clusters on the same row (rem). */
  groupGap: number;
}

/**
 * The tools shelf that hangs under the skills scene: a bordered card whose
 * label sits on its top edge like a tab (no second heading), the logo tiles,
 * and one sentence underneath. Fills its parent's width.
 */
export function TechShelf({ tile, columnGap, rowGap, groupGap }: TechShelfProps) {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const shadow = (isMobile ? 0.5 : 0.75) * rem;

  return (
    <View
      style={{
        ...UNSELECTABLE,
        alignItems: 'center',
        paddingTop: (isMobile ? 2.4 : 2.8) * rem,
        paddingBottom: (isMobile ? 1.6 : 2.2) * rem,
        paddingHorizontal: (isMobile ? 1 : 2.2) * rem,
        borderRadius: 1.5 * rem,
        borderWidth: 3,
        borderColor: colors.black,
        backgroundColor: colors.white,
        boxShadow: `${shadow}px ${shadow}px 0px 0px ${colors.lime}, ${shadow}px ${shadow}px 0px 3px ${colors.black}`,
      }}
    >
      <View style={{ position: 'absolute', top: -(isMobile ? 1.05 : 1.3) * rem, left: 0, right: 0, alignItems: 'center' }}>
        <View
          style={{
            paddingVertical: (isMobile ? 0.3 : 0.4) * rem,
            paddingHorizontal: (isMobile ? 1 : 1.4) * rem,
            borderRadius: 2 * rem,
            backgroundColor: colors.black,
            transform: [{ rotate: '-1.5deg' }],
          }}
        >
          <AppText numberOfLines={1} style={{ fontFamily: fonts.display, fontSize: (isMobile ? 0.95 : 1.25) * rem, lineHeight: (isMobile ? 1.3 : 1.7) * rem, color: colors.white }}>
            {t('skills.stackTitle')}
          </AppText>
        </View>
      </View>

      {/* One labelled cluster per category; clusters wrap like words. */}
      <View
        style={{
          alignSelf: 'stretch',
          flexDirection: 'row',
          flexWrap: 'wrap',
          // Phones: every cluster starts at the left edge; desktop rows are centred.
          justifyContent: isMobile ? 'flex-start' : 'center',
          columnGap: groupGap * rem,
          rowGap: (isMobile ? 1.5 : 1.9) * rem,
        }}
      >
        {TECH_GROUPS.map((group) => (
          <View key={group.id} style={{ maxWidth: '100%', gap: 0.6 * rem }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 0.45 * rem }}>
              <View style={{ width: 0.6 * rem, height: 0.6 * rem, borderRadius: rem, borderWidth: 1.5, borderColor: colors.black, backgroundColor: group.accent }} />
              <AppText
                numberOfLines={1}
                style={{
                  fontFamily: fonts.bold,
                  fontSize: (isMobile ? 0.72 : 0.8) * rem,
                  lineHeight: 1.1 * rem,
                  letterSpacing: 0.6,
                  color: colors.black,
                  textTransform: 'uppercase',
                }}
              >
                {t(`skills.groups.${group.id}`)}
              </AppText>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: columnGap * rem, rowGap: rowGap * rem }}>
              {group.items.map((tech) => (
                <TechTile key={tech.name} tech={tech} size={tile * rem} />
              ))}
            </View>
          </View>
        ))}
      </View>
      <AppText variant="body" style={{ textAlign: 'center', marginTop: (isMobile ? 1.4 : 1.6) * rem, maxWidth: 46 * rem }}>
        {t('skills.stackDescription')}
      </AppText>
    </View>
  );
}

/**
 * Mobile only: the tools shelf right under the skills scene. On desktop the
 * shelf is placed inside the skills section itself.
 */
export function TechWallSection() {
  const { rem, isMobile } = useBreakpoint();
  if (!isMobile) {
    return null;
  }

  return (
    <Section style={{ paddingTop: 1.6 * rem, paddingBottom: 3 * rem }}>
      <View style={{ alignSelf: 'center', width: 21.44 * rem }}>
        <TechShelf tile={3.2} columnGap={0.6} rowGap={0.7} groupGap={1.4} />
      </View>
    </Section>
  );
}
