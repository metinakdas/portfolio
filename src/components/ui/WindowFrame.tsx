import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/constants/theme';

export interface WindowFrameProps extends PropsWithChildren {
  tint?: string;
  style?: StyleProp<ViewStyle>;
}

/** Hand-drawn style window with panes and a sill; children peek out of it. */
export function WindowFrame({ children, tint = colors.sky, style }: WindowFrameProps) {
  return (
    <View style={style}>
      <View style={[styles.frame, { backgroundColor: tint }]}>
        <View style={styles.verticalBar} />
        <View style={styles.horizontalBar} />
        <View style={styles.content}>{children}</View>
      </View>
      <View style={styles.sill} />
    </View>
  );
}

const BORDER_WIDTH = 3;

const styles = StyleSheet.create({
  frame: {
    aspectRatio: 1.25,
    borderWidth: BORDER_WIDTH,
    borderColor: colors.ink,
    borderRadius: 6,
    overflow: 'hidden',
  },
  verticalBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: BORDER_WIDTH,
    marginLeft: -BORDER_WIDTH / 2,
    backgroundColor: colors.ink,
  },
  horizontalBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '32%',
    height: BORDER_WIDTH,
    backgroundColor: colors.ink,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  sill: {
    height: 12,
    marginHorizontal: -8,
    marginTop: -BORDER_WIDTH,
    borderWidth: BORDER_WIDTH,
    borderColor: colors.ink,
    borderRadius: 4,
    backgroundColor: colors.paper,
  },
});
