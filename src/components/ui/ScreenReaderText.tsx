import { Text, type TextStyle } from 'react-native';

/** Takes no space and is invisible, but screen readers still read it (the usual "sr-only" pattern). */
const hiddenStyle = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  borderWidth: 0,
  // A hidden copy of text that is also on screen: selecting and copying must not pick it up twice.
  userSelect: 'none',
} as unknown as TextStyle;

/**
 * Text for assistive technology only. Used next to text split into animated
 * letters (each letter hidden from screen readers), so the whole word is read
 * once instead of letter by letter. `aria-label` can't do this job: it isn't
 * allowed on plain text elements.
 */
export function ScreenReaderText({ children }: { children: string }) {
  return <Text style={hiddenStyle}>{children}</Text>;
}
