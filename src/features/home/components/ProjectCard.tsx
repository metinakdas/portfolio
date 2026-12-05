import { useState } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { Trans, useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Highlight } from '@/components/ui/Highlight';
import { PillButton } from '@/components/ui/PillButton';
import { RevealText } from '@/components/ui/RevealText';
import { breakpoints, colors, fonts } from '@/constants/theme';
import type { Project, ProjectStatus } from '@/data/projects';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { usePopup } from '@/providers/PopupProvider';
import { UNSELECTABLE } from '@/utils/layout';

const STATUS_COLORS: Record<ProjectStatus, { background: string; dot: string }> = {
  live: { background: colors.limeSoft, dot: '#16A34A' },
  openSource: { background: colors.skySoft, dot: colors.cardBlue },
  wip: { background: colors.butterSoft, dot: colors.orange },
  private: { background: colors.lavenderSoft, dot: '#7C3AED' },
};

/** Fake browser window with the project's big poster word. */
function Poster({ project, height }: { project: Project; height: number }) {
  const { rem } = useBreakpoint();
  const fontSize = Math.min(height * 0.42, (project.poster.length > 3 ? 4.2 : 5.2) * rem);

  return (
    <View
      style={{
        ...UNSELECTABLE,
        height,
        borderWidth: 3,
        borderColor: colors.black,
        borderRadius: 0.9 * rem,
        backgroundColor: project.paper,
        overflow: 'hidden',
      }}
    >
      <View style={{ flexDirection: 'row', gap: 0.35 * rem, padding: 0.6 * rem, borderBottomWidth: 3, borderColor: colors.black, backgroundColor: colors.white }}>
        {[colors.orange, colors.yellow, colors.limeSoft].map((dot) => (
          <View key={dot} style={{ width: 0.7 * rem, height: 0.7 * rem, borderRadius: rem, borderWidth: 1.5, borderColor: colors.black, backgroundColor: dot }} />
        ))}
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <AppText style={{ fontFamily: fonts.display, fontSize, lineHeight: fontSize * 1.1, letterSpacing: 0, color: colors.black }}>{project.poster}</AppText>
        <AppText style={{ fontFamily: fonts.bold, fontSize: 0.8 * rem, letterSpacing: 0.15 * rem, color: colors.black, marginTop: 0.2 * rem }}>
          {project.caption}
        </AppText>
      </View>
    </View>
  );
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const palette = STATUS_COLORS[status];

  return (
    <View
      style={{
        ...UNSELECTABLE,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 0.4 * rem,
        paddingVertical: 0.25 * rem,
        paddingHorizontal: 0.7 * rem,
        borderRadius: 2 * rem,
        borderWidth: 2,
        borderColor: colors.black,
        backgroundColor: palette.background,
      }}
    >
      <View style={{ width: 0.55 * rem, height: 0.55 * rem, borderRadius: rem, backgroundColor: palette.dot }} />
      <AppText style={{ fontFamily: fonts.bold, fontSize: 0.8 * rem, color: colors.black }}>{t(`projects.status.${status}`)}</AppText>
    </View>
  );
}

function StackTags({ stack }: { stack: readonly string[] }) {
  const { rem } = useBreakpoint();
  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 0.4 * rem }, UNSELECTABLE]}>
      {stack.map((tech) => (
        <View key={tech} style={{ paddingVertical: 0.2 * rem, paddingHorizontal: 0.55 * rem, borderRadius: 0.4 * rem, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.lightGray }}>
          <AppText style={{ fontFamily: fonts.medium, fontSize: 0.78 * rem, color: colors.ink }}>{tech}</AppText>
        </View>
      ))}
    </View>
  );
}

interface ProjectCardProps {
  project: Project;
  style?: StyleProp<ViewStyle>;
}

/** Side-project card: poster window, status, blurb, stack and links, over a coloured offset card. */
export function ProjectCard({ project, style }: ProjectCardProps) {
  const { t } = useTranslation();
  const { openPopup } = usePopup();
  const { rem, isMobile, width: windowWidth } = useBreakpoint();
  const [isHovered, setIsHovered] = useState(false);
  const isPressed = isHovered && windowWidth >= breakpoints.tablet;
  const isWide = Boolean(project.isFeatured) && !isMobile;
  const key = `projects.items.${project.id}` as const;
  const playHref = project.links.live ?? project.links.demo;

  const buttons = (
    <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 0.75 * rem, marginTop: 'auto', paddingTop: 1.25 * rem }}>
      {playHref && (
        <PillButton label={t(project.links.live ? 'projects.live' : 'projects.demo')} variant="dark" href={playHref} style={{ flex: isMobile ? undefined : 1 }} />
      )}
      {project.links.github && (
        <PillButton label={t('projects.github')} variant="light" href={project.links.github} style={{ flex: isMobile ? undefined : 1 }} />
      )}
      {!playHref && !project.links.github && (
        <PillButton label={t('projects.ask')} variant="prime" onPress={() => openPopup('order')} style={{ flex: isMobile ? undefined : 1 }} />
      )}
    </View>
  );

  const body = (
    <View style={{ flex: 1 }}>
      <StatusBadge status={project.status} />
      <RevealText text={t(`${key}.title`)} variant="h3" style={{ marginTop: 0.75 * rem }} />
      <AppText variant="bodyMedium" style={{ marginTop: 0.25 * rem, color: colors.grayText, fontFamily: fonts.semiBold }}>
        {t(`${key}.tagline`)}
      </AppText>
      <AppText variant="body" style={{ marginTop: 0.75 * rem }}>
        <Trans i18nKey={`${key}.description`} components={{ hl: <Highlight /> }} />
      </AppText>
      {project.isFeatured && (
        <View style={{ marginTop: 0.9 * rem, gap: 0.45 * rem }}>
          {(['realtime', 'security', 'admin', 'map'] as const).map((point) => (
            <View key={point} style={{ flexDirection: 'row', gap: 0.5 * rem, alignItems: 'flex-start' }}>
              <AppText style={{ ...UNSELECTABLE, fontFamily: fonts.display, fontSize: rem, lineHeight: 1.25 * rem, color: colors.cardBlue }}>→</AppText>
              <AppText variant="bodyMedium" style={{ flex: 1 }}>
                {t(`projects.items.rotaDefteri.points.${point}`)}
              </AppText>
            </View>
          ))}
        </View>
      )}
      <View style={{ marginTop: 1 * rem }}>
        <StackTags stack={project.stack} />
      </View>
      {buttons}
    </View>
  );

  return (
    <Pressable accessible={false} tabIndex={-1} onHoverIn={() => setIsHovered(true)} onHoverOut={() => setIsHovered(false)} style={[{ cursor: 'auto' } as ViewStyle, style]}>
      <View
        style={{
          position: 'absolute',
          top: (isMobile ? 0.75 : 1) * rem,
          left: 0.75 * rem,
          width: '100%',
          height: '100%',
          backgroundColor: project.accent,
          borderWidth: 3,
          borderColor: colors.black,
          borderRadius: 1.5 * rem,
        }}
      />
      <View
        style={
          {
            flex: 1,
            flexDirection: isWide ? 'row' : 'column',
            gap: (isWide ? 2.5 : 1.25) * rem,
            backgroundColor: colors.white,
            borderWidth: 3,
            borderColor: colors.black,
            borderRadius: 1.06 * rem,
            padding: (isMobile ? 1.25 : 2) * rem,
            transform: [{ translateX: isPressed ? 0.75 * rem : 0 }, { translateY: isPressed ? rem : 0 }],
            transitionProperty: 'transform',
            transitionDuration: '300ms',
          } as ViewStyle
        }
      >
        <View style={isWide ? { width: '42%' } : undefined}>
          <Poster project={project} height={(isWide ? 22 : isMobile ? 11 : 12.5) * rem} />
        </View>
        {body}
      </View>
    </Pressable>
  );
}
