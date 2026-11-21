import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/constants/theme';

interface DoodleProps {
  size?: number;
  style?: StyleProp<ViewStyle>;
}

interface SparkleProps extends DoodleProps {
  color?: string;
}

/** Four-point star used as a decorative accent near cards. */
export function Sparkle({ size = 40, color = colors.lime, style }: SparkleProps) {
  return (
    <Svg width={size} height={size} viewBox="-6 -6 112 112" style={style}>
      <Path
        d="M50 0 C55 35 65 45 100 50 C65 55 55 65 50 100 C45 65 35 55 0 50 C35 45 45 35 50 0 Z"
        fill={color}
        stroke={colors.ink}
        strokeWidth={6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export const CLOUD_PATH =
  'M22 60 q-20 0 -20 -16 q0 -16 20 -16 q4 -24 30 -24 q22 0 28 18 q28 -4 30 20 q0 18 -22 18 z';

export function Cloud({ size = 112, style }: DoodleProps) {
  return (
    <Svg width={size} height={(size * 64) / 114} viewBox="0 0 114 64" style={style}>
      <Path d={CLOUD_PATH} fill={colors.paper} stroke={colors.ink} strokeWidth={2.5} strokeLinejoin="round" />
    </Svg>
  );
}

export const BRICK_PATH = 'M0 18 H84 M24 18 V38 M64 18 V38 M0 38 H112 M44 38 V58 M28 58 H120 M90 38 V58';

/** A few loose brick lines, hinting at a wall behind the page. */
export function BrickDoodle({ size = 120, style }: DoodleProps) {
  return (
    <Svg width={size} height={(size * 64) / 122} viewBox="-1 10 122 54" style={style}>
      <Path d={BRICK_PATH} fill="none" stroke={colors.ink} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}
