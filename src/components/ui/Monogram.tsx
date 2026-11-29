import { View } from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { UNSELECTABLE } from '@/utils/layout';

import { AppText } from './AppText';

export interface MonogramProps {
  /** Diameter in px. */
  size: number;
  /** Text shown in the circle; defaults to the initials. */
  label?: string;
  background?: string;
  color?: string;
  borderWidth?: number;
}

/** Round badge with initials (or a short symbol), used as avatar and card badge. */
export function Monogram({ size, label = 'MA', background = colors.ink, color = colors.limeSoft, borderWidth = 0 }: MonogramProps) {
  return (
    <View
      accessible={false}
      style={{
        ...UNSELECTABLE,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: background,
        borderWidth,
        borderColor: colors.black,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppText
        style={{ fontFamily: fonts.display, fontSize: size * (label.length > 2 ? 0.3 : 0.38), lineHeight: size * 0.5, letterSpacing: 0, color }}
      >
        {label}
      </AppText>
    </View>
  );
}
