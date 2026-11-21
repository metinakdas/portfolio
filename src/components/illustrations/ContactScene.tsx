import { StyleSheet, View } from 'react-native';
import Svg, { G, Line, Path, Rect } from 'react-native-svg';

import { colors } from '@/constants/theme';

import { CLOUD_PATH } from './Doodles';
import { MascotShape } from './Mascot';

const VIEW_BOX = { width: 420, height: 320 };
const INK = { stroke: colors.ink, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Mascots waiting on a bench next to a mailbox while a paper plane flies by. */
export function ContactScene() {
  return (
    <View style={styles.container}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VIEW_BOX.width} ${VIEW_BOX.height}`}>
        <G transform="translate(250 6) scale(0.9)">
          <Path d={CLOUD_PATH} fill={colors.paper} {...INK} strokeWidth={2.5} />
        </G>

        {/* Paper plane */}
        <Path d="M40 70 L150 30 L110 110 L96 78 Z" fill={colors.paper} {...INK} />
        <Path d="M150 30 L96 78" fill="none" {...INK} />
        <Path d="M30 110 q20 14 46 6" fill="none" {...INK} strokeWidth={2} strokeDasharray="6 8" />

        {/* Mailbox */}
        <Line x1={70} y1={300} x2={70} y2={210} {...INK} strokeWidth={5} />
        <Path d="M30 210 V176 q0 -26 26 -26 H120 V210 Z" fill={colors.orange} {...INK} />
        <Rect x={54} y={176} width={44} height={8} rx={4} fill={colors.ink} />
        <Path d="M120 168 H138 V152 H120" fill={colors.lime} {...INK} />

        {/* Bench */}
        <Rect x={150} y={250} width={260} height={16} rx={5} fill={colors.paper} {...INK} />
        <Rect x={150} y={196} width={260} height={30} rx={5} fill={colors.paper} {...INK} />
        <Path d="M172 266 V300 M388 266 V300 M172 226 V250 M388 226 V250" fill="none" {...INK} />

        <G transform="translate(160 142)">
          <MascotShape color={colors.blue} mood="cool" />
        </G>
        <G transform="translate(280 142)">
          <MascotShape color={colors.lime} mood="happy" isWaving />
        </G>

        <Line x1={0} y1={300} x2={420} y2={300} {...INK} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 480,
    aspectRatio: VIEW_BOX.width / VIEW_BOX.height,
  },
});
