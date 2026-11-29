import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { AppText } from '@/components/ui/AppText';
import { Decor } from '@/components/ui/Decor';
import { RevealText } from '@/components/ui/RevealText';
import { Section } from '@/components/ui/Section';
import { Sticker } from '@/components/ui/Sticker';
import { colors } from '@/constants/theme';
import { PROJECTS_TITLE_DECORATIONS } from '@/data/headingDecorations';
import { PROJECTS } from '@/data/projects';
import { useBreakpoint } from '@/hooks/useBreakpoint';

import { ProjectCard } from '../components/ProjectCard';

/** Content width (rem) on desktop and mobile. */
const WIDTH = { desktop: 78, mobile: 21.63 } as const;
const GAP = { desktop: 3, mobile: 2.5 } as const;
const STICKER_WIDTH = { desktop: 11, mobile: 8.5 } as const;

/** Side projects: the featured one in a wide card, the rest in a grid. */
export function ProjectsSection() {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const width = (isMobile ? WIDTH.mobile : WIDTH.desktop) * rem;
  const gap = (isMobile ? GAP.mobile : GAP.desktop) * rem;
  const [featured, ...others] = PROJECTS;
  const columnWidth = isMobile ? width : (width - gap) / 2;

  return (
    <Section id="projects" style={{ paddingTop: (isMobile ? 4 : 10) * rem, paddingBottom: (isMobile ? 4 : 8) * rem, zIndex: 3 }}>
      {isMobile ? (
        <>
          <Decor source={images.decor.bricksSmall} x={9.6} y={1.2} w={2.13} h={1.52} />
          <Decor source={images.decor.dotMark} x={-11} y={9.5} w={0.63} h={1.18} />
        </>
      ) : (
        <>
          <Decor source={images.decor.linesLeft} x={-52.49} y={8.5} w={11.44} h={2.37} />
          <Decor source={images.decor.bricksB} x={30.5} y={4.2} w={10.31} h={5.62} />
          <Decor source={images.decor.squiggle} x={-46} y={40} w={3.5} h={4.62} />
        </>
      )}

      <View style={{ width, alignSelf: 'center' }}>
        <View style={{ maxWidth: (isMobile ? WIDTH.mobile : 40) * rem, alignSelf: isMobile ? 'center' : 'flex-start' }}>
          <RevealText
            text={t('projects.title')}
            variant="h2"
            decorations={PROJECTS_TITLE_DECORATIONS}
            style={{ textAlign: isMobile ? 'center' : 'left' }}
          />
          <AppText variant="bodyMedium" style={{ marginTop: rem, textAlign: isMobile ? 'center' : 'left', color: colors.ink }}>
            {t('projects.description')}
          </AppText>
        </View>

        <View style={{ marginTop: (isMobile ? 2.5 : 3.5) * rem }}>
          {featured && <ProjectCard project={featured} />}
          {featured && (
            <View
              style={{
                position: 'absolute',
                right: (isMobile ? -0.6 : -2) * rem,
                top: (isMobile ? -2.4 : -3) * rem,
                width: STICKER_WIDTH[isMobile ? 'mobile' : 'desktop'] * rem,
                zIndex: 4,
                pointerEvents: 'none',
              }}
            >
              <Sticker
                text={t('projects.featured')}
                accent={colors.orange}
                tilt={-10}
                sparkles="right"
                x={-STICKER_WIDTH[isMobile ? 'mobile' : 'desktop'] / 2}
                y={0}
                w={STICKER_WIDTH[isMobile ? 'mobile' : 'desktop']}
                wiggle="once"
              />
            </View>
          )}
        </View>

        <View style={{ marginTop: gap, flexDirection: isMobile ? 'column' : 'row', flexWrap: 'wrap', gap }}>
          {others.map((project) => (
            <ProjectCard key={project.id} project={project} style={{ width: columnWidth }} />
          ))}
        </View>
      </View>
    </Section>
  );
}
