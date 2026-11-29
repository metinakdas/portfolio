import { FontDisplay, type FontSource } from 'expo-font';

/**
 * WOFF2 subsets in public/fonts (Latin, Latin-1, Latin Extended-A for Turkish,
 * general punctuation, € ₺ ™ and arrows), about 200 KB in total instead of
 * 1.5 MB of TTF. public/index.html preloads the same files; keep both lists in sync.
 * Characters outside the subset fall back to the system font.
 */
const woff2 = (file: string): FontSource => ({ uri: `/fonts/${file}.woff2`, display: FontDisplay.SWAP });

export const FONT_SOURCES: Record<string, FontSource> = {
  TitanOne_400Regular: woff2('TitanOne-Regular'),
  Knewave_400Regular: woff2('Knewave-Regular'),
  Caveat_700Bold: woff2('Caveat-Bold'),
  InterTight_400Regular: woff2('InterTight-Regular'),
  InterTight_500Medium: woff2('InterTight-Medium'),
  InterTight_600SemiBold: woff2('InterTight-SemiBold'),
  InterTight_700Bold: woff2('InterTight-Bold'),
};
