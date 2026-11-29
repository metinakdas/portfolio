import { colors } from '@/constants/theme';

export type AchievementCategory = 'security' | 'software' | 'ai' | 'business';

export type AchievementId = 'siberVatan' | 'webSecurity' | 'pentest' | 'whiteHat' | 'csharp' | 'html5' | 'ai' | 'entrepreneurship';

export interface Achievement {
  id: AchievementId;
  category: AchievementCategory;
  /** Short mark on the round badge (a symbol or short word, not translated). */
  mark: string;
}

/** Badge fill and card shadow of each category. */
export const ACHIEVEMENT_CATEGORIES: Record<AchievementCategory, { paper: string; shadow: string }> = {
  security: { paper: colors.peachSoft, shadow: colors.orange },
  software: { paper: colors.skySoft, shadow: colors.cardBlue },
  ai: { paper: colors.limeSoft, shadow: '#9bbf1f' },
  business: { paper: colors.mint, shadow: '#1f9d55' },
};

/**
 * Certificates as unlocked achievements, oldest track first (security, then
 * software and AI). Names, issuers and dates come from the CV and LinkedIn.
 */
export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'siberVatan', category: 'security', mark: 'SV' },
  { id: 'webSecurity', category: 'security', mark: 'WEB' },
  { id: 'pentest', category: 'security', mark: 'PT' },
  { id: 'whiteHat', category: 'security', mark: 'HACK' },
  { id: 'csharp', category: 'software', mark: 'C#' },
  { id: 'html5', category: 'software', mark: '</>' },
  { id: 'ai', category: 'ai', mark: 'AI' },
  { id: 'entrepreneurship', category: 'business', mark: 'PLAN' },
];
