import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';

import { THOUGHT_ORDER } from '@/data/wall';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useStagedMount } from '@/hooks/useStagedMount';

import { AboutIntroSection } from '../sections/AboutIntroSection';
import { AboutWorkSection } from '../sections/AboutWorkSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { StickyElevator } from './StickyElevator';
import { ThoughtCycleProvider } from './ThoughtCycle';

/** Parts of the elevator track, mounted in this order: about intro, about work, experience, the lift. */
const TRACK_PARTS = 4;

/**
 * About and experience share one wrapper: on desktop the lift hangs from
 * the crane rope in the middle of it, stuck to the top of the viewport.
 */
export function ElevatorTrack() {
  const { isMobile } = useBreakpoint();
  const [track, setTrack] = useState({ top: 0, height: 0 });

  const handleLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    setTrack({ top: nativeEvent.layout.y, height: nativeEvent.layout.height });
  };

  // Its three sections and the lift are heavy to build: one per idle moment instead of all in one go.
  const { mounted } = useStagedMount(TRACK_PARTS, 0);

  return (
    <View onLayout={handleLayout} style={{ zIndex: 2 }}>
      <ThoughtCycleProvider order={THOUGHT_ORDER}>
        <AboutIntroSection />
        {mounted >= 2 && <AboutWorkSection />}
      </ThoughtCycleProvider>
      {mounted >= 3 && <ExperienceSection />}
      {mounted >= TRACK_PARTS && !isMobile && <StickyElevator trackTop={track.top} trackHeight={track.height} />}
    </View>
  );
}
