import * as Linking from 'expo-linking';
import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { SOCIAL_LINKS, type SocialLinkId } from '@/constants/links';
import { colors, fonts } from '@/constants/theme';

export interface SocialButtonProps {
  id: SocialLinkId;
  label: string;
  size?: number;
}

const BACKGROUND_COLORS: Record<SocialLinkId, string> = {
  linkedin: colors.blue,
  email: colors.orange,
};

export function SocialButton({ id, label, size = 40 }: SocialButtonProps) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => void Linking.openURL(SOCIAL_LINKS[id])}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: BACKGROUND_COLORS[id] },
        pressed && styles.pressed,
      ]}
    >
      {id === 'linkedin' ? (
        <AppText style={[styles.linkedinGlyph, { fontSize: size * 0.45, lineHeight: size * 0.55 }]}>in</AppText>
      ) : (
        <Svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
          <Rect x={2} y={5} width={20} height={14} rx={2} fill={colors.paper} stroke={colors.ink} strokeWidth={2} />
          <Path d="M3 7 L12 13 L21 7" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinejoin="round" />
        </Svg>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.ink,
    boxShadow: `1px 3px 0px 0px ${colors.ink}`,
  },
  pressed: {
    transform: [{ translateY: 2 }],
    boxShadow: `0px 1px 0px 0px ${colors.ink}`,
  },
  linkedinGlyph: {
    fontFamily: fonts.bold,
    color: colors.paper,
  },
});
