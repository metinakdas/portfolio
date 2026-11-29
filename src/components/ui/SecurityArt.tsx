import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { colors } from '@/constants/theme';

/** Drawing box; matches the window area of an experience card. */
const BOX = { width: 236, height: 124 } as const;

/**
 * A shield with a padlock next to a small terminal window, in the site's
 * thick-outline cartoon style (the cyber security training card). Fills its parent.
 */
export function SecurityArt() {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${BOX.width} ${BOX.height}`}>
      {/* Terminal window, tilted behind the shield */}
      <G transform="rotate(6 160 66)">
        <Rect x={112} y={30} width={104} height={72} rx={8} fill="#1B2130" stroke={colors.black} strokeWidth={2.6} />
        <Path d="M112,46 L216,46" stroke={colors.black} strokeWidth={2.2} />
        <Circle cx={122} cy={38} r={2.6} fill={colors.orange} />
        <Circle cx={131} cy={38} r={2.6} fill={colors.yellow} />
        <Circle cx={140} cy={38} r={2.6} fill={colors.lime} />
        <Path d="M124,58 L132,64 L124,70" stroke={colors.lime} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M138,70 L156,70" stroke={colors.lime} strokeWidth={2.6} strokeLinecap="round" />
        <Path d="M124,82 L176,82 M124,91 L158,91" stroke="#8FA3B8" strokeWidth={2.4} strokeLinecap="round" />
      </G>

      {/* Shield with a padlock */}
      <G transform="rotate(-8 84 62)">
        <Path
          d="M84,14 C98,24 112,27 124,27 C124,62 114,90 84,108 C54,90 44,62 44,27 C56,27 70,24 84,14 Z"
          fill={colors.lime}
          stroke={colors.black}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <Path d="M84,24 C94,31 104,34 114,35" stroke={colors.white} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
        <Path d="M72,56 L72,48 C72,34 96,34 96,48 L96,56" stroke={colors.black} strokeWidth={3.2} fill="none" strokeLinecap="round" />
        <Rect x={64} y={55} width={40} height={30} rx={6} fill={colors.white} stroke={colors.black} strokeWidth={3} />
        <Circle cx={84} cy={67} r={4} fill={colors.black} />
        <Path d="M84,69 L84,77" stroke={colors.black} strokeWidth={3} strokeLinecap="round" />
      </G>

      {/* Sparkles */}
      <Path d="M30,20 l2.500,-7 l2.500,7 l7,2.500 l-7,2.500 l-2.500,7 l-2.500,-7 l-7,-2.500 Z" fill={colors.yellow} stroke={colors.black} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M210,104 l2,-5 l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2 Z" fill={colors.lime} stroke={colors.black} strokeWidth={1.6} strokeLinejoin="round" />
    </Svg>
  );
}

/**
 * An open laptop with a terminal on screen and a magnifier that has caught a
 * bug: the cyber security training card. Fills its parent.
 */
export function SecurityTrainingArt() {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${BOX.width} ${BOX.height}`}>
      {/* Laptop */}
      <G transform="rotate(-4 108 64)">
        <Rect x={52} y={18} width={112} height={74} rx={8} fill="#1B2130" stroke={colors.black} strokeWidth={2.8} />
        <Path d="M64,36 L72,42 L64,48" stroke={colors.lime} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M78,48 L96,48" stroke={colors.lime} strokeWidth={2.6} strokeLinecap="round" />
        <Path d="M64,60 L118,60 M64,70 L100,70 M64,80 L128,80" stroke="#8FA3B8" strokeWidth={2.4} strokeLinecap="round" />
        <Path d="M38,92 L178,92 L188,106 Q108,112 28,106 Z" fill={colors.white} stroke={colors.black} strokeWidth={2.8} strokeLinejoin="round" />
        <Path d="M92,99 L124,99" stroke={colors.black} strokeWidth={2.2} strokeLinecap="round" />
      </G>

      {/* Magnifier with a caught bug */}
      <G transform="rotate(8 172 58)">
        <Path d="M190,80 L212,104" stroke={colors.black} strokeWidth={8} strokeLinecap="round" />
        <Path d="M190,80 L210,102" stroke={colors.orange} strokeWidth={3.6} strokeLinecap="round" />
        <Circle cx={170} cy={58} r={28} fill="#E3F4FF" stroke={colors.black} strokeWidth={3.2} />
        <Path d="M156,48 L150,42 M156,60 L148,60 M158,70 L152,76 M184,48 L190,42 M184,60 L192,60 M182,70 L188,76" stroke={colors.black} strokeWidth={2.2} strokeLinecap="round" />
        <Path d="M170,44 C182,44 184,56 184,62 C184,72 178,78 170,78 C162,78 156,72 156,62 C156,56 158,44 170,44 Z" fill={colors.orange} stroke={colors.black} strokeWidth={2.4} />
        <Path d="M170,50 L170,78" stroke={colors.black} strokeWidth={2} />
        <Circle cx={164} cy={54} r={2.2} fill={colors.black} />
        <Circle cx={176} cy={54} r={2.2} fill={colors.black} />
      </G>

      <Path d="M34,30 l2.5,-7 l2.5,7 l7,2.5 l-7,2.5 l-2.5,7 l-2.5,-7 l-7,-2.5 Z" fill={colors.lime} stroke={colors.black} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}
