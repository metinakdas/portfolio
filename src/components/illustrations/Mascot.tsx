import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import { colors } from '@/constants/theme';
import type { MascotMood } from '@/types/content';

export interface MascotShapeProps {
  color?: string;
  mood?: MascotMood;
  isWaving?: boolean;
}

const STROKE = { stroke: colors.ink, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/**
 * "Bit", the portfolio mascot: a small monitor-headed robot.
 * Drawn in a 120x120 box so it can be embedded in other SVG scenes.
 */
export function MascotShape({ color = colors.lime, mood = 'happy', isWaving = false }: MascotShapeProps) {
  return (
    <G>
      <Line x1={60} y1={22} x2={60} y2={10} {...STROKE} />
      <Circle cx={60} cy={8} r={5} fill={colors.paper} {...STROKE} />

      <Path d="M18 56 q-13 4 -10 20" fill="none" {...STROKE} />
      <Path
        d={isWaving ? 'M102 52 q16 -8 12 -28' : 'M102 56 q13 4 10 20'}
        fill="none"
        {...STROKE}
      />

      <Rect x={18} y={22} width={84} height={62} rx={14} fill={color} {...STROKE} />
      <Rect x={28} y={31} width={64} height={43} rx={8} fill={colors.paper} {...STROKE} />

      {mood === 'cool' ? (
        <>
          <Rect x={37} y={43} width={20} height={12} rx={4} fill={colors.ink} />
          <Rect x={63} y={43} width={20} height={12} rx={4} fill={colors.ink} />
          <Line x1={57} y1={47} x2={63} y2={47} {...STROKE} />
        </>
      ) : (
        <>
          <Circle cx={47} cy={49} r={5} fill={colors.ink} />
          {mood === 'wink' ? (
            <Path d="M67 50 q6 -6 12 0" fill="none" {...STROKE} />
          ) : (
            <Circle cx={73} cy={49} r={5} fill={colors.ink} />
          )}
        </>
      )}
      <Path d="M50 61 q10 9 20 0" fill="none" {...STROKE} />

      <Rect x={52} y={84} width={16} height={11} fill={colors.paper} {...STROKE} />
      <Rect x={34} y={95} width={52} height={12} rx={6} fill={color} {...STROKE} />
    </G>
  );
}

export interface MascotProps extends MascotShapeProps {
  size?: number;
}

export function Mascot({ size = 120, ...shapeProps }: MascotProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 112">
      <MascotShape {...shapeProps} />
    </Svg>
  );
}
