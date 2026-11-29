import { Image } from 'expo-image';
import { useEffect, useState, type ComponentRef } from 'react';
import { Animated, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { Trans, useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { GraduationArt } from '@/components/ui/GraduationArt';
import { Highlight } from '@/components/ui/Highlight';
import { PillButton } from '@/components/ui/PillButton';
import { RevealText } from '@/components/ui/RevealText';
import { SecurityArt, SecurityTrainingArt } from '@/components/ui/SecurityArt';
import { Sticker } from '@/components/ui/Sticker';
import { breakpoints, colors, fonts } from '@/constants/theme';
import type { ExperienceEntry } from '@/data/experience';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useOnScreen } from '@/hooks/useOnScreen';
import { formatPeriod } from '@/utils/date';
import { LoadableImage } from '@/components/ui/Skeleton';

/** Green dot that keeps pulsing, for the role I'm in right now. */
function LiveDot({ size }: { size: number }) {
  const [pulse] = useState(() => new Animated.Value(0));
  const { ref, isOnScreen } = useOnScreen<ComponentRef<typeof View>>();

  useEffect(() => {
    if (!isOnScreen) {
      return;
    }
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: false }));
    loop.start();
    return () => loop.stop();
  }, [isOnScreen, pulse]);

  return (
    <View ref={ref} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size,
          backgroundColor: '#16A34A',
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
          transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.4] }) }],
        }}
      />
      <View style={{ width: size, height: size, borderRadius: size, backgroundColor: '#16A34A', borderWidth: 1.5, borderColor: colors.black }} />
    </View>
  );
}

/** Company and period of the current role, set in a lime pill with a live dot. */
function CurrentRoleBadge({ company, period }: { company: string; period: string }) {
  const { rem } = useBreakpoint();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        maxWidth: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 0.5 * rem,
        marginTop: 0.6 * rem,
        paddingVertical: 0.35 * rem,
        paddingHorizontal: 0.8 * rem,
        borderRadius: 2 * rem,
        borderWidth: 2,
        borderColor: colors.black,
        backgroundColor: colors.limeSoft,
        boxShadow: `2px 2px 0px 0px ${colors.black}`,
      }}
    >
      <LiveDot size={0.6 * rem} />
      <AppText style={{ flexShrink: 1, fontFamily: fonts.bold, fontSize: 0.85 * rem, lineHeight: 1.1 * rem, color: colors.black }}>
        {company} · {period}
      </AppText>
    </View>
  );
}

interface ExperienceCardProps {
  entry: ExperienceEntry;
  style?: StyleProp<ViewStyle>;
}

/** Career card: window illustration, role, period and blurb, over a coloured offset card. */
export function ExperienceCard({ entry, style }: ExperienceCardProps) {
  const { t, i18n } = useTranslation();
  const itemKey = `experience.items.${entry.id}` as const;
  const period = formatPeriod(entry.period, i18n.language, t('experience.present'));
  const { rem, isMobile, width: windowWidth } = useBreakpoint();
  const [isHovered, setIsHovered] = useState(false);
  // From 991px the card sinks onto its coloured shadow card on hover.
  const isPressed = isHovered && windowWidth >= breakpoints.tablet;
  const width = (isMobile ? 21.63 : 24) * rem;
  const imageWidth = (isMobile ? 18.25 : 16.38) * rem;
  const imageHeight = (isMobile ? 14.6 : 21.44) * rem;
  const overlay = entry.overlay?.[isMobile ? 'mobile' : 'desktop'];
  const graduation = entry.graduation?.[isMobile ? 'mobile' : 'desktop'];
  const security = entry.security?.[isMobile ? 'mobile' : 'desktop'];
  const isCurrent = entry.period.end === null;
  const sink = {
    transform: [{ translateX: isPressed ? 0.75 * rem : 0 }, { translateY: isPressed ? rem : 0 }],
    transitionProperty: 'transform',
    transitionDuration: '300ms',
  } as object;

  return (
    <Pressable
      accessible={false}
      tabIndex={-1}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      style={[{ width, cursor: 'auto' } as ViewStyle, style]}
    >
      <View
        style={{
          position: 'absolute',
          top: (isMobile ? 0.75 : 1) * rem,
          left: 0.75 * rem,
          width: '100%',
          height: '100%',
          backgroundColor: entry.accent,
          borderWidth: 3,
          borderColor: colors.black,
          borderRadius: 1.5 * rem,
        }}
      />
      <View
        style={{
          backgroundColor: colors.white,
          borderWidth: 3,
          borderColor: colors.black,
          borderRadius: 1.06 * rem,
          paddingTop: (isMobile ? 1.5 : 2.75) * rem,
          paddingHorizontal: (isMobile ? 1.5 : 2) * rem,
          paddingBottom: (isMobile ? 1.5 : 1.88) * rem,
          transform: [{ translateX: isPressed ? 0.75 * rem : 0 }, { translateY: isPressed ? rem : 0 }],
          transitionProperty: 'transform',
          transitionDuration: '300ms',
        } as ViewStyle}
      >
        <LoadableImage
          accessibilityLabel=""
          source={entry.image[isMobile ? 'mobile' : 'desktop']}
          contentFit="contain"
          style={{ width: imageWidth, height: imageHeight, alignSelf: 'center' }}
        />
        <RevealText text={t(`${itemKey}.title`)} variant="h3" style={{ marginTop: 1.5 * rem }} />
        {isCurrent && <CurrentRoleBadge company={entry.company} period={period} />}
        {!isCurrent && (
          <AppText variant="bodyMedium" style={{ marginTop: 0.5 * rem, color: colors.grayText }}>
            {entry.company} · {period}
          </AppText>
        )}
        <AppText variant="body" style={{ marginTop: 0.75 * rem }}>
          <Trans i18nKey={`${itemKey}.description`} components={{ hl: <Highlight /> }} />
        </AppText>
        <PillButton
          label={t('experience.cta')}
          variant="light"
          href={entry.action.url}
          style={[{ marginTop: (isMobile ? 1 : 1.5) * rem, alignSelf: 'stretch' }, isMobile && { paddingVertical: 0.63 * rem }]}
        />
      </View>
      {overlay && (
        <Image
          accessibilityLabel=""
          source={overlay.source}
          contentFit="contain"
          style={{
            position: 'absolute',
            left: (overlay.x ?? 1.69) * rem,
            top: overlay.y * rem,
            width: overlay.w * rem,
            height: overlay.h * rem,
            pointerEvents: 'none',
            // The character belongs to the card, so it sinks with it.
            ...sink,
          } as object}
        />
      )}
      {isCurrent && (
        <View
          style={[
            { position: 'absolute', right: (isMobile ? -0.8 : -2.2) * rem, top: (isMobile ? -1.6 : -2.2) * rem, width: (isMobile ? 8 : 10) * rem, zIndex: 3, pointerEvents: 'none' },
            sink,
          ]}
        >
          <Sticker text={t('experience.now')} accent={colors.limeSoft} tilt={8} shadow="right" sparkles="left" x={-(isMobile ? 4 : 5)} y={0} w={isMobile ? 8 : 10} wiggle="loop" />
        </View>
      )}
      {graduation && (
        <View
          style={[
            { position: 'absolute', left: graduation.x * rem, top: graduation.y * rem, width: graduation.w * rem, height: graduation.h * rem, pointerEvents: 'none' },
            sink,
          ]}
        >
          <GraduationArt />
        </View>
      )}
      {security && (
        <View
          style={[
            { position: 'absolute', left: security.x * rem, top: security.y * rem, width: security.w * rem, height: security.h * rem, pointerEvents: 'none' },
            sink,
          ]}
        >
          {entry.security?.art === 'laptop' ? <SecurityTrainingArt /> : <SecurityArt />}
        </View>
      )}
    </Pressable>
  );
}
