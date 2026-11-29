import { Component, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

import { AppText } from './AppText';
import { PillButton } from './PillButton';

interface ChunkBoundaryProps {
  /** Shown instead of the children once one of them has failed to load or render. */
  fallback: ReactNode;
  onError?: () => void;
  children: ReactNode;
}

/**
 * Catches a failure below it (typically a lazy chunk that could not be
 * downloaded) so that only this part of the page is replaced by `fallback`
 * instead of the whole app unmounting to a blank screen.
 */
export class ChunkBoundary extends Component<ChunkBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/** "The rest of the page could not be loaded", with a button that loads the page again. */
export function ChunkError() {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();

  return (
    <View accessibilityRole="alert" style={{ alignItems: 'center', gap: 1.2 * rem, paddingVertical: 4 * rem, paddingHorizontal: 1.22 * rem }}>
      <AppText variant="small" style={{ color: colors.grayText, textAlign: 'center' }}>
        {t('common.loadError')}
      </AppText>
      {Platform.OS === 'web' && <PillButton label={t('common.reload')} variant="dark" onPress={() => window.location.reload()} />}
    </View>
  );
}
