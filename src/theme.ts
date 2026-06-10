// Design tokens for the neon-glass look. Every color in the app lives here.

export const colors = {
  bg: '#05070F',
  bgRaised: '#0A0F1F',

  glass: 'rgba(140, 165, 255, 0.07)',
  glassStrong: 'rgba(140, 165, 255, 0.12)',
  glassInput: 'rgba(10, 16, 34, 0.45)',
  hairline: 'rgba(160, 190, 255, 0.16)',
  hairlineBright: 'rgba(170, 200, 255, 0.34)',

  text: '#ECF1FF',
  textDim: 'rgba(236, 241, 255, 0.58)',
  textFaint: 'rgba(236, 241, 255, 0.34)',

  indigo: '#6C7BFF',
  cyan: '#3EE6FF',
  violet: '#9D7BFF',
  mint: '#34E8A4',
  coral: '#FF5D73',
  amber: '#FFC24B',

  mintDeep: '#0E3B2C',
  coralDeep: '#3D1420',
} as const;

export const gradients = {
  accent: ['#6C7BFF', '#3EC9FF'] as const,
  mint: ['#1CBF82', '#3BEFC0'] as const,
  coral: ['#FF4D67', '#FF8A5C'] as const,
  amber: ['#FFAA3D', '#FFD45C'] as const,
  cardSheen: ['rgba(255,255,255,0.09)', 'rgba(255,255,255,0)'] as const,
} as const;

export const font = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semibold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
} as const;

export const radius = {
  card: 28,
  control: 16,
  tile: 18,
  pill: 999,
} as const;

/** 4pt spacing scale. */
export const sp = (n: number) => n * 4;

/** Soft colored glow for buttons / highlights (iOS + web). */
export const glow = (color: string, opacity = 0.45, radiusPx = 18) => ({
  shadowColor: color,
  shadowOpacity: opacity,
  shadowRadius: radiusPx,
  shadowOffset: { width: 0, height: 6 },
  elevation: 8,
});
