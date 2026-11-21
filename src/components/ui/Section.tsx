import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { SectionId } from '@/constants/sections';
import { layout, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useScroll } from '@/providers/ScrollProvider';

export interface SectionProps extends PropsWithChildren {
  /** When set, the section becomes a scroll target for the navigation. */
  id?: SectionId;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Full-width page section with a centered, max-width content column.
 */
export function Section({ id, style, contentStyle, children }: SectionProps) {
  const { registerSection } = useScroll();
  const { isMobile } = useBreakpoint();

  return (
    <View
      ref={id ? (node) => registerSection(id, node) : undefined}
      collapsable={false}
      style={[styles.section, isMobile && styles.sectionMobile, style]}
    >
      <View style={[styles.content, isMobile && styles.contentMobile, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  sectionMobile: {
    paddingVertical: spacing.xl,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    paddingHorizontal: spacing.lg,
  },
  contentMobile: {
    paddingHorizontal: spacing.md,
  },
});
