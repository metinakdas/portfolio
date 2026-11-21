import Svg, { G, Line, Path, Rect } from 'react-native-svg';

import { colors } from '@/constants/theme';

import { MascotShape } from './Mascot';

const INK = { stroke: colors.ink, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export interface CraneLiftProps {
  width?: number;
}

/** Mascot riding a platform that hangs from a crane hook. */
export function CraneLift({ width = 200 }: CraneLiftProps) {
  return (
    <Svg width={width} height={(width * 330) / 200} viewBox="0 0 200 330">
      <Line x1={100} y1={0} x2={100} y2={70} {...INK} />
      <Path d="M100 70 q-16 4 -16 20 q0 18 18 18 q14 0 16 -12" fill="none" {...INK} strokeWidth={5} />
      <Path d="M100 104 L24 170 M100 104 L176 170" fill="none" {...INK} />

      <Rect x={14} y={170} width={172} height={120} rx={6} fill={colors.paper} {...INK} />
      <Line x1={100} y1={170} x2={100} y2={290} {...INK} strokeWidth={2} />
      <Line x1={14} y1={210} x2={186} y2={210} {...INK} strokeWidth={2} />

      <G transform="translate(40 176)">
        <MascotShape color={colors.purple} mood="happy" />
      </G>

      <Rect x={4} y={288} width={192} height={16} rx={5} fill={colors.paper} {...INK} />
      <Path d="M40 304 v16 M160 304 v16" fill="none" {...INK} />
    </Svg>
  );
}
