/**
 * OlimpAccred Design System - Material Design 3 (MD3) Expressive Palette
 * MD3 Tonal Color Roles, Expressive Surfaces, and Fluid Radius System.
 */

export const Colors = {
  // MD3 Primary Tonal System
  primary: '#005AC1',              // MD3 Primary (Electric Indigo-Blue)
  primaryDark: '#004397',          // MD3 Primary Dark Tonal Alias
  primaryLight: '#D8E2FF',         // MD3 Primary Light Tonal Alias
  onPrimary: '#FFFFFF',
  primaryContainer: '#D8E2FF',     // MD3 Primary Container
  onPrimaryContainer: '#001A41',   // MD3 On-Primary Container

  // MD3 Secondary & Tertiary Tonal System
  secondary: '#535F70',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#D7E3F8',
  onSecondaryContainer: '#101C2B',

  tertiary: '#6B5778',
  tertiaryContainer: '#F2DAFF',
  onTertiaryContainer: '#251431',

  // MD3 Neutral Surfaces & Container Hierarchy
  surface: '#FEF7FF',              // MD3 Surface Lowest
  surfaceContainerLow: '#F7F2FA',  // MD3 Surface Container Low
  surfaceContainer: '#F3EDF7',     // MD3 Surface Container Standard
  surfaceContainerHigh: '#ECE6F0', // MD3 Surface Container High
  surfaceContainerHighest: '#E6E0E9', // MD3 Surface Container Highest
  onSurface: '#1D1B20',            // MD3 On-Surface Main Text
  onSurfaceVariant: '#49454F',     // MD3 Muted Subtitle Text
  
  // MD3 Outline & Borders
  outline: '#79747E',
  outlineVariant: 'rgba(121, 116, 126, 0.25)',

  // MD3 Expressive Status Tonal Containers
  status: {
    granted: {
      bg: '#10B981',          // Emerald Green
      text: '#FFFFFF',
      icon: '#FFFFFF',
      label: 'KIRISH RUXSAT ETILDI ✅',
    },
    denied: {
      bg: '#EF4444',          // Vivid Crimson Red
      text: '#FFFFFF',
      icon: '#FFFFFF',
      label: 'KIRISH RAD ETILDI ❌',
    },
    warning: {
      bg: '#F59E0B',          // Bright Amber Orange
      text: '#FFFFFF',
      icon: '#FFFFFF',
      label: 'ALLAQACHON OLGAN ⚠️',
    },
    offline: {
      container: '#C5E7FF',       // MD3 Info Blue Container
      bg: '#C5E7FF',              // Backward-compatibility alias
      onContainer: '#001E30',
      accent: '#006399',
      label: 'OFFLINE MODE ℹ️',
    },
  },

  // Expressive Category Badges (MD3 Tonal Chips)
  categories: {
    VIP: { color: '#D97706', text: 'VIP MEHMON', badgeBg: '#FEF3C7' },
    ATHLETE: { color: '#2563EB', text: 'SPORTCHI', badgeBg: '#DBEAFE' },
    COACH: { color: '#0D9488', text: 'MURABBIY / HAKAM', badgeBg: '#CCFBF1' },
    MEDIA: { color: '#7C3AED', text: 'JURNALIST / PRESS', badgeBg: '#EDE9FE' },
    VOLUNTEER: { color: '#059669', text: 'VOLONTYOR', badgeBg: '#D1FAE5' },
    STAFF: { color: '#334155', text: 'TASHKILOTCHI', badgeBg: '#E2E8F0' },
  },
} as const;

export const MD3Shapes = {
  cornerFull: 9999,   // MD3 Expressive Pill shape
  cornerExtraLarge: 28, // MD3 Large Card / Modal shape
  cornerLarge: 20,      // MD3 Standard Card shape
  cornerMedium: 16,     // MD3 Input / Button shape
  cornerSmall: 12,      // MD3 Chip / Badge shape
} as const;

export const Typography = {
  fontFamily: {
    heading: 'System',
    body: 'System',
    mono: 'Courier',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 36,
    statusFlash: 42,
  },
} as const;

export const Shadows = {
  md3Level1: {
    shadowColor: '#1D1B20',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  md3Level2: {
    shadowColor: '#1D1B20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  md3Level3: {
    shadowColor: '#005AC1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;


