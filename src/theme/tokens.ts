// Design tokens based on Venmo-inspired design system for JobNimbus Expense Management

export const colors = {
  // Primary Colors
  primary: '#3B82F6',
  primaryDark: '#1E40AF',
  primaryLight: '#DBEAFE',
  
  // Secondary Colors
  secondary: '#6B7280',
  secondaryLight: '#F3F4F6',
  secondaryPale: '#FAFAFA',
  
  // Accent Colors
  accentPrimary: '#10B981',
  accentSecondary: '#F59E0B',
  gradientStart: '#3B82F6',
  gradientEnd: '#1E40AF',
  
  // Semantic Colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Expense Category Colors
  materials: '#8B5CF6',
  labor: '#06B6D4',
  equipment: '#F97316',
  permits: '#84CC16',
  fuel: '#EF4444',
  food: '#F59E0B',
  other: '#6B7280',
  
  // Neutral Palette
  neutral50: '#FAFAFA',
  neutral100: '#F5F5F5',
  neutral200: '#E5E5E5',
  neutral300: '#D4D4D4',
  neutral400: '#A3A3A3',
  neutral500: '#737373',
  neutral600: '#525252',
  neutral700: '#404040',
  neutral800: '#262626',
  neutral900: '#171717',
  
  // Common colors
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export const typography = {
  // Font families
  fontFamily: {
    primary: 'SF Pro Display, -apple-system, BlinkMacSystemFont, Roboto, Helvetica Neue, sans-serif',
    monospace: 'SF Mono, Consolas, Monaco, monospace',
  },
  
  // Font weights
  fontWeight: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  
  // Type scale
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '600',
    letterSpacing: -0.02,
  },
  h2: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
    letterSpacing: -0.01,
  },
  h3: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '500',
    letterSpacing: -0.01,
  },
  h4: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '500',
    letterSpacing: 0,
  },
  
  // Body text
  bodyLarge: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '400',
  },
  body: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '400',
  },
  bodySmall: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  caption: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    textTransform: 'uppercase' as const,
  },
  
  // Financial amounts
  amountLarge: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
    fontFamily: 'SF Mono, Consolas, Monaco, monospace',
  },
  amountMedium: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    fontFamily: 'SF Mono, Consolas, Monaco, monospace',
  },
  amountSmall: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500',
    fontFamily: 'SF Mono, Consolas, Monaco, monospace',
  },
};

export const spacing = {
  // Base unit: 8px
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

export const borderRadius = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  primary: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
};

export const layout = {
  // Screen dimensions
  screenPadding: spacing.md,
  cardPadding: spacing.md,
  
  // Touch targets (iOS HIG & Material Design)
  minTouchTarget: 44, // iOS minimum
  recommendedTouchTarget: 48, // Recommended for accessibility
  largeTouchTarget: 56, // For primary actions
  
  // Form elements
  inputHeight: 48,
  buttonHeight: 48,
  buttonHeightLarge: 56, // For primary CTAs
  
  // Mobile-first spacing
  safeAreaTop: 44, // iPhone notch consideration
  safeAreaBottom: 34, // iPhone home indicator
  tabBarHeight: 83, // Standard tab bar with safe area
  
  // Breakpoints (for responsive design)
  breakpoints: {
    mobile: 480,
    tablet: 1024,
    desktop: 1440,
  },
  
  // Content width constraints
  maxContentWidth: 414, // iPhone Pro Max width
  maxFormWidth: 320, // Optimal form width for readability
};

export const animations = {
  // Timing functions
  easing: {
    easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.6, 1)',
    spring: { tension: 300, friction: 30 },
  },
  
  // Durations
  duration: {
    micro: 150,
    short: 250,
    medium: 350,
    long: 500,
  },
};

// Category mappings for easy access
export const categoryColors = {
  materials: colors.materials,
  labor: colors.labor,
  equipment: colors.equipment,
  permits: colors.permits,
  fuel: colors.fuel,
  food: colors.food,
  other: colors.other,
};

export const categoryLabels = {
  materials: 'Materials',
  labor: 'Labor',
  equipment: 'Equipment',
  permits: 'Permits',
  fuel: 'Fuel',
  food: 'Food',
  other: 'Other',
};
