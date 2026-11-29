import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { colors } from '@/constants/theme';

/** Drawing box; matches the window area of an experience card. */
const BOX = { width: 236, height: 124 } as const;

/** Four-pointed sparkle centred on (cx, cy). */
const sparkle = (cx: number, cy: number, r: number) => {
  const k = r * 0.22;
  return `M${cx},${cy - r} C${cx + k},${cy - k} ${cx + k},${cy - k} ${cx + r},${cy} C${cx + k},${cy + k} ${cx + k},${cy + k} ${cx},${cy + r} C${cx - k},${cy + k} ${cx - k},${cy + k} ${cx - r},${cy} C${cx - k},${cy - k} ${cx - k},${cy - k} ${cx},${cy - r}Z`;
};

/**
 * A graduation cap tossed over the window and a rolled diploma tied with a
 * ribbon, in the site's thick-outline cartoon style. Fills its parent.
 */
export function GraduationArt() {
  const cx = 128;
  const cy = 46;

  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${BOX.width} ${BOX.height}`}>
      {/* Mortarboard, slightly tilted */}
      <G transform={`rotate(-9 ${cx} ${cy})`}>
        <Path
          d={`M${cx - 30},${cy + 6} L${cx - 28},${cy + 27} Q${cx},${cy + 39} ${cx + 28},${cy + 27} L${cx + 30},${cy + 6} Z`}
          fill="#2B2B2B"
          stroke={colors.black}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <Path d={`M${cx - 26},${cy + 22} Q${cx},${cy + 31} ${cx + 26},${cy + 22}`} stroke="#555" strokeWidth={2} fill="none" strokeLinecap="round" />
        <Path
          d={`M${cx - 56},${cy} L${cx},${cy - 22} L${cx + 56},${cy} L${cx},${cy + 22} Z`}
          fill="#1B1B1B"
          stroke={colors.black}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <Path d={`M${cx - 40},${cy - 2} L${cx - 6},${cy - 15}`} stroke="#4A4A4A" strokeWidth={2.2} strokeLinecap="round" />
        {/* Tassel */}
        <Path d={`M${cx},${cy} Q${cx + 22},${cy - 2} ${cx + 38},${cy + 6} L${cx + 38},${cy + 30}`} stroke={colors.yellow} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path
          d={`M${cx + 33},${cy + 29} L${cx + 43},${cy + 29} L${cx + 45},${cy + 45} L${cx + 31},${cy + 45} Z`}
          fill={colors.yellow}
          stroke={colors.black}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Path d={`M${cx + 35},${cy + 33} L${cx + 34.5},${cy + 44} M${cx + 38},${cy + 33} L${cx + 38},${cy + 44} M${cx + 41},${cy + 33} L${cx + 41.5},${cy + 44}`} stroke={colors.black} strokeWidth={1.1} />
        <Circle cx={cx} cy={cy} r={4} fill={colors.yellow} stroke={colors.black} strokeWidth={1.8} />
      </G>

      {/* Rolled diploma with a red ribbon */}
      <G transform="rotate(-16 70 98)">
        <Rect x={28} y={86} width={84} height={24} rx={12} fill="#FFF4D6" stroke={colors.black} strokeWidth={2.4} />
        <Path d="M40,88 Q36,98 40,108" stroke="#E8D5A6" strokeWidth={2} fill="none" />
        <Circle cx={108} cy={98} r={11} fill="#FBE7B5" stroke={colors.black} strokeWidth={2.2} />
        <Circle cx={108} cy={98} r={5} fill="none" stroke={colors.black} strokeWidth={1.6} />
        <Rect x={64} y={85} width={9} height={26} fill={colors.orange} stroke={colors.black} strokeWidth={1.8} />
        <Path d="M68,111 L60,124 L66,121 L68,126 Z M69,111 L77,124 L71,121 L69,126 Z" fill={colors.orange} stroke={colors.black} strokeWidth={1.6} strokeLinejoin="round" />
      </G>

      <Path d={sparkle(206, 30, 9)} fill={colors.limeSoft} stroke={colors.black} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d={sparkle(40, 40, 6)} fill={colors.limeSoft} stroke={colors.black} strokeWidth={1.6} strokeLinejoin="round" />
      <Path d={sparkle(182, 100, 5)} fill={colors.limeSoft} stroke={colors.black} strokeWidth={1.4} strokeLinejoin="round" />
    </Svg>
  );
}
