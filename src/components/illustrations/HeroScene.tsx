import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import { colors } from '@/constants/theme';

import { BRICK_PATH, CLOUD_PATH } from './Doodles';
import { MascotShape } from './Mascot';

const VIEW_BOX = { width: 1200, height: 430 };
const INK = { stroke: colors.ink, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const CODE_LINES = [
  { x: 446, y: 150, width: 120, color: colors.lime },
  { x: 466, y: 172, width: 200, color: colors.paper },
  { x: 466, y: 194, width: 150, color: colors.orange },
  { x: 486, y: 216, width: 190, color: colors.paper },
  { x: 486, y: 238, width: 90, color: colors.blue },
  { x: 466, y: 260, width: 140, color: colors.paper },
  { x: 446, y: 282, width: 60, color: colors.lime },
] as const;

/** Line-art workspace skyline shown under the hero title. */
export function HeroScene() {
  return (
    <View style={styles.container}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VIEW_BOX.width} ${VIEW_BOX.height}`}>
        {/* Sky */}
        <G transform="translate(40 30) scale(1.5)">
          <Path d={CLOUD_PATH} fill={colors.paper} {...INK} strokeWidth={2} />
        </G>
        <G transform="translate(930 10) scale(1.8)">
          <Path d={CLOUD_PATH} fill={colors.paper} {...INK} strokeWidth={1.8} />
        </G>
        <G transform="translate(300 20)">
          <Path d={CLOUD_PATH} fill={colors.paper} {...INK} strokeWidth={2.5} />
        </G>
        <G transform="translate(1010 170) scale(0.9)">
          <Path d={BRICK_PATH} fill="none" {...INK} />
        </G>
        <G transform="translate(20 200) scale(0.8)">
          <Path d={BRICK_PATH} fill="none" {...INK} />
        </G>

        {/* Ground */}
        <Line x1={0} y1={400} x2={1200} y2={400} {...INK} />

        {/* Server rack with antenna */}
        <Line x1={205} y1={170} x2={205} y2={90} {...INK} />
        <Line x1={175} y1={105} x2={235} y2={105} {...INK} />
        <Line x1={185} y1={122} x2={225} y2={122} {...INK} />
        <Circle cx={205} cy={86} r={6} fill={colors.orange} {...INK} />
        <Rect x={130} y={170} width={150} height={230} rx={10} fill={colors.paper} {...INK} />
        {[190, 240, 290, 340].map((y) => (
          <G key={y}>
            <Rect x={146} y={y} width={118} height={36} rx={6} fill={colors.paper} {...INK} />
            <Circle cx={162} cy={y + 18} r={5} fill={colors.lime} {...INK} strokeWidth={2} />
            <Line x1={182} y1={y + 18} x2={248} y2={y + 18} {...INK} strokeWidth={2} />
          </G>
        ))}

        {/* Desk */}
        <Rect x={330} y={352} width={560} height={16} rx={6} fill={colors.paper} {...INK} />
        <Line x1={360} y1={368} x2={350} y2={400} {...INK} />
        <Line x1={860} y1={368} x2={870} y2={400} {...INK} />

        {/* Monitor */}
        <Rect x={410} y={110} width={380} height={212} rx={18} fill={colors.paper} {...INK} strokeWidth={4} />
        <Rect x={426} y={126} width={348} height={180} rx={8} fill={colors.ink} />
        {CODE_LINES.map((line) => (
          <Rect key={line.y} x={line.x} y={line.y} width={line.width} height={9} rx={4.5} fill={line.color} />
        ))}
        <Path d="M570 322 L560 352 H640 L630 322" fill={colors.paper} {...INK} />

        {/* Mug */}
        <Rect x={810} y={312} width={40} height={40} rx={6} fill={colors.yellow} {...INK} />
        <Path d="M850 322 q18 0 18 12 q0 12 -18 12" fill="none" {...INK} />
        <Path d="M822 300 q-8 -10 0 -20 M838 300 q-8 -10 0 -20" fill="none" {...INK} strokeWidth={2} />

        {/* Plant */}
        <Path d="M350 352 L356 316 H390 L396 352 Z" fill={colors.orange} {...INK} />
        <Path d="M373 316 q-30 -30 -18 -60 q22 20 18 60" fill={colors.lime} {...INK} />
        <Path d="M373 316 q30 -24 22 -52 q-22 14 -22 52" fill={colors.lime} {...INK} />

        {/* Whiteboard */}
        <Rect x={960} y={230} width={170} height={120} rx={8} fill={colors.paper} {...INK} />
        <Path d="M990 262 l-16 16 l16 16 M1030 262 l16 16 l-16 16 M1014 256 l-10 44" fill="none" {...INK} />
        <Line x1={1066} y1={270} x2={1108} y2={270} {...INK} strokeWidth={2} />
        <Line x1={1066} y1={288} x2={1096} y2={288} {...INK} strokeWidth={2} />
        <Line x1={985} y1={350} x2={975} y2={400} {...INK} />
        <Line x1={1105} y1={350} x2={1115} y2={400} {...INK} />

        {/* Mascots */}
        <G transform="translate(18 292)">
          <MascotShape color={colors.blue} mood="wink" isWaving />
        </G>
        <G transform="translate(880 293)">
          <MascotShape color={colors.purple} mood="cool" />
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: VIEW_BOX.width / VIEW_BOX.height,
  },
});
