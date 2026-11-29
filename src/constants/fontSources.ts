import { Caveat_700Bold } from '@expo-google-fonts/caveat/700Bold';
import { InterTight_400Regular } from '@expo-google-fonts/inter-tight/400Regular';
import { InterTight_500Medium } from '@expo-google-fonts/inter-tight/500Medium';
import { InterTight_600SemiBold } from '@expo-google-fonts/inter-tight/600SemiBold';
import { InterTight_700Bold } from '@expo-google-fonts/inter-tight/700Bold';
import { Knewave_400Regular } from '@expo-google-fonts/knewave/400Regular';
import { TitanOne_400Regular } from '@expo-google-fonts/titan-one/400Regular';
import type { FontSource } from 'expo-font';

/**
 * Font files per family name (the names used in the theme). Native apps load
 * the full TTFs; the web build uses small WOFF2 subsets (fontSources.web.ts).
 * Each weight is imported from its own path so unused weights stay out of the bundle.
 */
export const FONT_SOURCES: Record<string, FontSource> = {
  TitanOne_400Regular,
  Knewave_400Regular,
  Caveat_700Bold,
  InterTight_400Regular,
  InterTight_500Medium,
  InterTight_600SemiBold,
  InterTight_700Bold,
};
