export const colors = {
  // backgrounds and surfaces
  background: '#0F1729',
  surface: '#1E293B',
  surfaceHover: '#26364F',
  surfaceAlt: '#111827', // background behind the logo

  // text (only 2 + 1 "on color")
  textPrimary: '#F1F5FF',
  textSecondary: '#CAD5E2',
  textOnColor: '#FFFFFF', // text on top of a colored fill (e.g. blue button)

  // fills (NEVER use as text color: 3.4:1 on the background)
  primaryFill: '#2563EB',
  mint: '#10B981',
  mintHover: '#5EE9B5',
  mintText: '#06251D', // text on the mint button

  // light blue accents (these work for text: ~7.6:1 on the background)
  accentLabel: '#A6C6FF',
  accentTitle: '#7DAAFF',
  accentIcon: '#9FBFFF',

  // borders (2 levels + focus)
  border: '#30405A',       // cards, dividers, lists
  borderStrong: '#394860', // inputs and secondary button
  focusRing: '#9FC2FF',    // keyboard focus ring
  timeline: '#49618A',

  // interactions
  secondaryButtonHover: '#1D293D',

  // filters (text uses textPrimary)
  filterActiveBg: '#233C62',

  // status badges
  badgeInUseBg: '#124435',
  badgeInUseText: '#A3F3D7',
  badgeMaintenanceBg: '#483621',
  badgeMaintenanceText: '#FFE0A4',
  badgeInStockBg: '#233C62',
  badgeInStockText: '#C5DAFF',

  // errors
  errorBg: '#382133',
  errorText: '#FFB5BC',
  errorBorder: '#FF646780', // 50% opacity

  // equipment icons
  equipmentIconBg: '#21385E',
  equipmentIconBorder: '#395681',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 12,    // inputs / small cards
  md: 16,    // large cards
  full: 999, // pills / avatars
} as const;

export const typography = {
  label: { fontSize: 12, lineHeight: 16 },
  bodySmall: { fontSize: 14, lineHeight: 20 },
  body: { fontSize: 16, lineHeight: 24 },
  title: { fontSize: 20, lineHeight: 28 },
  titleLarge: { fontSize: 30, lineHeight: 36 }, // was 28: adjusted by the ~1.07 mockup scale
} as const;

export const fontFamily = {
    title:'PlusJakartaSans_700Bold',
    body:'Inter_400Regular',
    bodyMedium:'Inter_500Medium',
    bodySemiBold:'Inter_600SemiBold'
} as const;