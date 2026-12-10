/**
 * Centralized Formal Color Constants for Mekina Plus
 * Inspired by executive automotive showroom standards:
 * Deep Royal Indigo + Crisp Pearl Surfaces + Restrained Terracotta Accent.
 */

export const BRAND_COLORS = {
  // Primary Brand — Deep Royal Indigo
  indigoDeep: '#1E1747',
  indigoPrimary: '#2D2264',
  indigoHover: '#3A2D7E',
  indigoSoft: '#ECEAF8',

  // Restrained Accent — Terracotta Coral (used sparingly for highlights & icons)
  accentCoral: '#E25838',
  accentCoralHover: '#C94628',
  accentCoralTint: '#FDF1ED',

  // Neutral Surfaces & Typography
  canvasLight: '#F5F6FA',
  surfaceLight: '#FFFFFF',
  studioPedestalLight: '#F1F2F7',
  studioPedestalEdge: '#E5E7F0',
  borderLight: '#E3E5EE',
  inkPrimary: '#111827',
  inkSecondary: '#475569',
  inkMuted: '#64748B',

  // Dark Mode Surfaces
  canvasDark: '#0D0B1C',
  surfaceDark: '#16132D',
  studioPedestalDark: '#1D1938',
  borderDark: '#2B2650',

  // Semantic Trust States
  trustSuccess: '#12805C',
  trustWarning: '#B45309',
  trustDanger: '#C82829',
  trustInfo: '#1D4ED8',
} as const;

export const VEHICLE_STUDIO_PALETTE = {
  light: {
    backdropTop: '#F4F5F9',
    backdropBottom: '#E8EAF2',
    floorShadow: 'rgba(30, 23, 71, 0.16)',
    glassTint: '#1E1747',
    wheelRim: '#CBD5E1',
    wheelTire: '#1E293B',
  },
  dark: {
    backdropTop: '#221D42',
    backdropBottom: '#15122B',
    floorShadow: 'rgba(0, 0, 0, 0.45)',
    glassTint: '#0B0918',
    wheelRim: '#94A3B8',
    wheelTire: '#0F172A',
  },
} as const;

export const CHART_PALETTE = {
  primarySeries: BRAND_COLORS.indigoPrimary,
  secondarySeries: BRAND_COLORS.accentCoral,
  pieSlices: [
    BRAND_COLORS.indigoPrimary,
    BRAND_COLORS.accentCoral,
    BRAND_COLORS.trustInfo,
    BRAND_COLORS.trustSuccess,
    BRAND_COLORS.trustWarning,
  ],
} as const;
