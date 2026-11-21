export const colors = {
  ink: '#000000',
  text: '#212121',
  paper: '#FFFFFF',
  muted: '#8C8C8C',
  line: '#E4E4E4',
  lime: '#C5F82A',
  blue: '#2D6BEA',
  orange: '#F0622D',
  purple: '#9B8AFB',
  yellow: '#FFD84D',
  sky: '#DCEBFF',
  error: '#D92D20',
} as const;

export const fonts = {
  display: 'RammettoOne_400Regular',
  regular: 'InterTight_400Regular',
  medium: 'InterTight_500Medium',
  semiBold: 'InterTight_600SemiBold',
  bold: 'InterTight_700Bold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
  xxl: 72,
  section: 120,
} as const;

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const breakpoints = {
  mobile: 768,
  tablet: 1100,
} as const;

export const layout = {
  maxContentWidth: 1200,
  navbarHeight: 80,
} as const;

export type ColorName = keyof typeof colors;
