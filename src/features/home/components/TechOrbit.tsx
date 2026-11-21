import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';

import { Mascot } from '@/components/illustrations/Mascot';
import { AppText } from '@/components/ui/AppText';
import { colors, fonts, radius } from '@/constants/theme';
import { TECHNOLOGY_ITEMS } from '@/data/skills';

export interface TechOrbitProps {
  size: number;
}

const ORBIT_STROKE = { fill: 'none', stroke: colors.ink, strokeWidth: 0.6 } as const;

/** Technologies circling the mascot like planets on hand-drawn orbits. */
export function TechOrbit({ size }: TechOrbitProps) {
  const isCompact = size < 420;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Ellipse cx={50} cy={50} rx={48} ry={30} {...ORBIT_STROKE} />
        <Ellipse cx={50} cy={50} rx={48} ry={30} transform="rotate(60 50 50)" {...ORBIT_STROKE} />
        <Ellipse cx={50} cy={50} rx={48} ry={30} transform="rotate(-60 50 50)" {...ORBIT_STROKE} />
      </Svg>

      <View style={styles.center}>
        <Mascot size={size * 0.34} color={colors.lime} mood="cool" isWaving />
      </View>

      {TECHNOLOGY_ITEMS.map((technology) => (
        <View
          key={technology.name}
          style={[styles.badgeAnchor, { top: `${technology.position.top}%`, left: `${technology.position.left}%` }]}
        >
          <View style={[styles.badge, isCompact && styles.badgeCompact, { backgroundColor: technology.color }]}>
            <AppText style={[styles.badgeLabel, isCompact && styles.badgeLabelCompact]}>{technology.name}</AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeAnchor: {
    position: 'absolute',
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.ink,
    boxShadow: `2px 3px 0px 0px ${colors.ink}`,
  },
  badgeCompact: {
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  badgeLabel: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 19,
    color: colors.ink,
  },
  badgeLabelCompact: {
    fontSize: 12,
    lineHeight: 15,
  },
});
