// lib/theme.ts
// Design tokens — single source of truth for the Shiksha mobile app.
// Warm oat + deep teal + coral accent. Bricolage Grotesque + Plus Jakarta Sans.

export const colors = {
  // Surfaces
  bg:         '#F3EEE5',
  surface:    '#FFFFFF',
  surfaceAlt: '#FBF8F3',

  // Ink
  ink:        '#15282E',
  inkSoft:    '#52666E',
  inkMuted:   '#8A98A0',
  line:       '#E8DFD2',

  // Brand
  primary:     '#0B6B78',
  primarySoft: '#E0EEEF',
  primaryInk:  '#063840',

  // Accent (coral — urgent / CTA)
  accent:     '#ED6F4E',
  accentSoft: '#FCE2D9',

  // Semantic
  green:      '#3FA678',
  greenSoft:  '#D8F0E2',
  yellow:     '#E8B23B',
  yellowSoft: '#FBEFC8',
  purple:     '#8B5CF6',
  purpleSoft: '#EADCFB',
  blue:       '#3B82F6',
  blueSoft:   '#DBE7FB',
  red:        '#DC2626',
  redSoft:    '#FBDBD2',

  // Calendar event dots (kept in sync with web app)
  eventAssignment:    '#57D982',
  eventQuiz:          '#B04AD7',
  eventLiveSession:   '#38BDF8',
  eventPrivateSession:'#FF8A65',
}

export const spacing = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  22,
  xxl: 32,
}

export const radii = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   22,
  pill: 999,
}

export const fonts = {
  display:      'BricolageGrotesque_700Bold',
  displayMd:    'BricolageGrotesque_500Medium',
  body:         'PlusJakartaSans_400Regular',
  bodyMedium:   'PlusJakartaSans_500Medium',
  bodySemibold: 'PlusJakartaSans_600SemiBold',
  bodyBold:     'PlusJakartaSans_700Bold',
  bodyHeavy:    'PlusJakartaSans_800ExtraBold',
}

export const shadows = {
  card: {
    shadowColor:   '#0F282E',
    shadowOffset:  { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius:  24,
    elevation:     2,
  },
  raised: {
    shadowColor:   '#0F282E',
    shadowOffset:  { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius:  28,
    elevation:     6,
  },
  cta: {
    shadowColor:   '#0B6B78',
    shadowOffset:  { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius:  16,
    elevation:     4,
  },
}

export const theme = { colors, spacing, radii, fonts, shadows }
export default theme
