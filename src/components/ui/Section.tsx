import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import type { SectionId } from '@/constants/sections';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useScroll } from '@/providers/ScrollProvider';

export interface SectionProps {
  /** Registers the section as a navbar scroll target. */
  id?: SectionId;
  /** Height in rem. Children are laid out absolutely inside it. */
  height?: number;
  style?: StyleProp<ViewStyle>;
  /**
   * `box-none` lets the pointer through the section's empty areas to layers
   * underneath while its children stay interactive. A prop, not a style:
   * react-native-web ignores `box-none` in styles.
   */
  pointerEvents?: 'auto' | 'box-none';
}

/** Full-width page section; decorations are positioned in rem from its top. */
export function Section({ id, height, style, pointerEvents, children }: PropsWithChildren<SectionProps>) {
  const { rem } = useBreakpoint();
  const { registerSection } = useScroll();

  return (
    <View
      ref={id ? (node) => registerSection(id, node) : undefined}
      pointerEvents={pointerEvents}
      // data-section: the click statistics (ClickTracker) record which section a click was in.
      {...(id ? ({ dataSet: { section: id } } as object) : null)}
      style={[{ width: '100%', position: 'relative' }, height !== undefined && { height: height * rem }, style]}
    >
      {children}
    </View>
  );
}
