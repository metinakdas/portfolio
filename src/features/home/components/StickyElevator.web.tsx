import { View, type ViewStyle } from 'react-native';

import { images } from '@/assets/images';
import { RiveAnimation } from '@/components/animations/RiveAnimation';
import { RIVE } from '@/constants/animations';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { placeAt } from '@/utils/layout';

import { LIFT_HEIGHT, TRACK_OFFSET, type StickyElevatorProps } from './StickyElevator.types';

/**
 * Web: the lift rides a track as tall as the about + portfolio wrapper and
 * uses CSS `position: sticky`, so the browser keeps it pinned to the top of
 * the viewport on the compositor, frame-perfect.
 */
export function StickyElevator({ trackHeight }: StickyElevatorProps) {
  const { rem } = useBreakpoint();
  const height = Math.max(trackHeight, LIFT_HEIGHT * rem);

  return (
    <View
      // The track lets the pointer through; only the lift itself reacts to it.
      // (Passed as a prop: react-native-web ignores `box-none` in styles.)
      pointerEvents="box-none"
      style={[placeAt(rem, { x: -32.43, y: TRACK_OFFSET, w: 68.16 }), { height, zIndex: 5 }]}
    >
      <View style={{ position: 'sticky', top: 0, width: '100%', height: LIFT_HEIGHT * rem } as unknown as ViewStyle}>
        <RiveAnimation {...RIVE.elevatorDesktop} fallback={images.elevator.liftDesktop} eager style={{ width: '100%', height: '100%' }} />
      </View>
    </View>
  );
}
