import { Animated } from 'react-native';

import { images } from '@/assets/images';
import { RiveAnimation } from '@/components/animations/RiveAnimation';
import { RIVE } from '@/constants/animations';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useScroll } from '@/providers/ScrollProvider';
import { placeAt } from '@/utils/layout';

import { LIFT_HEIGHT, TRACK_OFFSET, type StickyElevatorProps } from './StickyElevator.types';

/**
 * Native: there is no `position: sticky`, so the lift is translated by the
 * scroll offset. The offset is driven on the UI thread (native driver), which
 * keeps it in step with the scroll instead of lagging a frame behind.
 */
export function StickyElevator({ trackTop, trackHeight }: StickyElevatorProps) {
  const { rem } = useBreakpoint();
  const { scrollY } = useScroll();

  const start = trackTop + TRACK_OFFSET * rem;
  const travel = Math.max(0, trackHeight - LIFT_HEIGHT * rem);
  const translateY = scrollY.interpolate({
    inputRange: [start, start + travel + 1],
    outputRange: [0, travel + 1],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        placeAt(rem, { x: -32.43, y: TRACK_OFFSET, w: 68.16, h: LIFT_HEIGHT }),
        { transform: [{ translateY }], zIndex: 5 },
      ]}
    >
      <RiveAnimation {...RIVE.elevatorDesktop} fallback={images.elevator.liftDesktop} style={{ width: '100%', height: '100%' }} />
    </Animated.View>
  );
}
