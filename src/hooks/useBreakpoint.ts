import { useWindowDimensions } from 'react-native';

import { breakpoints } from '@/constants/theme';

export interface Breakpoint {
  width: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

export const useBreakpoint = (): Breakpoint => {
  const { width } = useWindowDimensions();
  const isMobile = width < breakpoints.mobile;
  const isTablet = !isMobile && width < breakpoints.tablet;

  return { width, isMobile, isTablet, isDesktop: !isMobile && !isTablet };
};
