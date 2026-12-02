import { lazy, Suspense, useEffect, useState } from 'react';
import { Animated, Platform, View, type ViewStyle } from 'react-native';

import { ChunkBoundary, ChunkError } from '@/components/ui/ChunkBoundary';
import { SectionLoader } from '@/components/ui/SectionLoader';
import { colors } from '@/constants/theme';
import { Navbar } from '@/features/navigation/Navbar';
import { Popups } from '@/features/popups/Popups';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { usePageReady } from '@/hooks/usePageReady';
import { useStagedMount } from '@/hooks/useStagedMount';
import { PopupProvider, usePopup } from '@/providers/PopupProvider';
import { ScrollProvider, useScroll } from '@/providers/ScrollProvider';
import { loadRestOfPageNow, prefetchBelowTheFold } from '@/utils/prefetch';

import { BackToTop } from './components/BackToTop';
import { ScrollCue } from './components/ScrollCue';
import { HeroSection } from './sections/HeroSection';

/*
 * Only the hero is in the first JavaScript the page downloads. Everything below
 * the fold are separate chunks, fetched together once the page
 * has loaded, and built when the visitor first moves, touches or scrolls.
 */
/** A chunk that failed to download (a network blip) is asked for once more before giving up. */
const RETRY_AFTER = 1500;
const withRetry =
  <T,>(load: () => Promise<T>) =>
  () =>
    load().catch(() => new Promise<T>((resolve, reject) => setTimeout(() => load().then(resolve, reject), RETRY_AFTER)));

const CHUNKS = {
  track: withRetry(() => import('./components/ElevatorTrack')),
  projects: withRetry(() => import('./sections/ProjectsSection')),
  skills: withRetry(() => import('./sections/SkillsSection')),
  techWall: withRetry(() => import('./sections/TechWallSection')),
  resume: withRetry(() => import('./sections/ResumeSection')),
  contact: withRetry(() => import('./sections/ContactSection')),
} as const;

const ElevatorTrack = lazy(() => CHUNKS.track().then((module) => ({ default: module.ElevatorTrack })));
const ProjectsSection = lazy(() => CHUNKS.projects().then((module) => ({ default: module.ProjectsSection })));
const SkillsSection = lazy(() => CHUNKS.skills().then((module) => ({ default: module.SkillsSection })));
const TechWallSection = lazy(() => CHUNKS.techWall().then((module) => ({ default: module.TechWallSection })));
const ResumeSection = lazy(() => CHUNKS.resume().then((module) => ({ default: module.ResumeSection })));
const ContactSection = lazy(() => CHUNKS.contact().then((module) => ({ default: module.ContactSection })));

/** Page blocks from top to bottom; on web they mount one after another (see useStagedMount). */
const BLOCKS = [
  () => <HeroSection />,
  () => <ElevatorTrack />,
  () => <ProjectsSection />,
  () => <SkillsSection />,
  () => <TechWallSection />,
  () => (
    <View style={{ zIndex: 1 }}>
      <ResumeSection />
    </View>
  ),
  () => (
    <View style={{ zIndex: 2 }}>
      <ContactSection />
    </View>
  ),
] as const;

/**
 * The rest of the page is built at the visitor's first sign of life (moving
 * the pointer, touching, scrolling, pressing a key), so on a phone the first
 * screen stays light until someone is actually there to go further. Its code
 * and pictures are downloaded before that, so building starts at once. If
 * nothing happens for this long (ms), it is built anyway.
 */
const BUILD_REST_AFTER = 8000;
/** Any of these means the visitor is there and may scroll next. */
const SIGNS_OF_LIFE = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'] as const;

function HomeContent() {
  const { scrollViewRef, handleScroll, setBuildTrigger } = useScroll();
  const { activePopup } = usePopup();
  const { isMobile } = useBreakpoint();
  const [hasFailed, setHasFailed] = useState(false);
  const { mounted: mountedBlocks, start: buildRest, isStarted: isBuildingRest } = useStagedMount(BLOCKS.length, BUILD_REST_AFTER);

  // All chunks of the rest of the page are fetched at once instead of one per block.
  // They are fetched as soon as the page has loaded (download only, nothing is built yet), so a
  // visitor who scrolls early finds them already there.
  const isPageReady = usePageReady();
  const shouldFetchRest = isPageReady || isBuildingRest;
  useEffect(() => {
    if (shouldFetchRest) {
      Object.values(CHUNKS).forEach((load) => void load().catch(() => undefined));
      prefetchBelowTheFold();
    }
  }, [shouldFetchRest]);

  // With the whole page built, its pictures are fetched in the background, before the visitor scrolls to them.
  const isPageBuilt = mountedBlocks >= BLOCKS.length;
  useEffect(() => {
    if (isPageBuilt) {
      loadRestOfPageNow();
    }
  }, [isPageBuilt]);

  useEffect(() => {
    if (Platform.OS !== 'web' || isBuildingRest) {
      return;
    }
    const options = { passive: true, capture: true } as const;
    SIGNS_OF_LIFE.forEach((name) => window.addEventListener(name, buildRest, options));
    return () => SIGNS_OF_LIFE.forEach((name) => window.removeEventListener(name, buildRest, options));
  }, [buildRest, isBuildingRest]);

  // A menu link used before its section exists (keyboard users never scroll or tap first) starts the build.
  useEffect(() => {
    setBuildTrigger(buildRest);
    return () => setBuildTrigger(null);
  }, [buildRest, setBuildTrigger]);

  const isPopupWanted = activePopup !== null;

  const handlePageScroll: typeof handleScroll = (event) => {
    buildRest();
    handleScroll(event);
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.white }}
      onStartShouldSetResponderCapture={() => {
        buildRest();
        return false;
      }}
    >
      {/* First in the document so the Tab key reaches the menu first; it is laid over the page (absolute), so the order changes nothing on screen. */}
      <Navbar />
      {/* No `overflow: hidden` on the content container: it would break the lift's CSS sticky. */}
      {/* Native keeps the bare Animated.event: wrapping it would turn off its native driver. */}
      <Animated.ScrollView
        ref={scrollViewRef}
        role="main"
        onScroll={Platform.OS === 'web' ? handlePageScroll : handleScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
        // Decorations reach past the sides of the page; `clip` cuts them off without making the
        // container scrollable sideways (and, unlike `hidden`, without breaking the lift's CSS sticky).
        contentContainerStyle={Platform.OS === 'web' ? ({ overflowX: 'clip' } as ViewStyle) : undefined}
      >
        <HeroSection />
        {/* Each later block is its own chunk; while one is still downloading, the loader below stands in for it. */}
        {/* A chunk that cannot be downloaded must not take the whole page down: the hero stays, with a note. */}
        <ChunkBoundary fallback={<ChunkError />} onError={() => setHasFailed(true)}>
          <Suspense fallback={null}>
            {BLOCKS.slice(1, mountedBlocks).map((Block, index) => (
              <Block key={index} />
            ))}
          </Suspense>
        </ChunkBoundary>
        {/* Later sections are built one by one (see useStagedMount); say so until the last one is in. */}
        {mountedBlocks < BLOCKS.length && !hasFailed && <SectionLoader />}
      </Animated.ScrollView>
      {isMobile && <ScrollCue />}
      {!isPopupWanted && <BackToTop />}
      {/* In the main bundle on purpose: a press on a button must open its popup at once, with nothing to download first. */}
      {isPopupWanted && <Popups />}
    </View>
  );
}

export function HomeScreen() {
  return (
    <ScrollProvider>
      <PopupProvider>
        <HomeContent />
      </PopupProvider>
    </ScrollProvider>
  );
}
