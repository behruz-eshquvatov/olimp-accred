/**
 * OlimpAccred Design System - Mobile Light Theme Tokens
 * Clean, high-contrast, bright Light Mode UI for Mobile Scanner app.
 */

export const Colors = {
  // Brand & Backgrounds (Pure Light Mode)
  primary: '#297294',        // Brand Steel Blue
  primaryDark: '#245C78',    // Darker Steel Blue
  secondary: '#0F172A',      // Dark Slate
  background: '#F8FAFC',     // Clean Light Slate Background
  surface: '#FFFFFF',        // Pure White Cards & Panels
  surfaceSecondary: '#F1F5F9', // Light Gray Surface
  textPrimary: '#0F172A',    // Dark Slate Primary Text
  textSecondary: '#64748B',  // Subtitle / Muted Text
  border: '#E2E8F0',         // Soft Divider Border

  // High-Visibility Access Control Status Flashes (Light Mode Overlay)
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
      bg: '#0284C7',          // Sky Blue
      text: '#FFFFFF',
      icon: '#FFFFFF',
      label: 'OFFLINE MODE ℹ️',
    },
  },

  // Category Banner Neon Colors (Visible on badges & mobile)
  categories: {
    VIP: { color: '#D97706', text: 'VIP MEHMON', badgeBg: '#FEF3C7' },
    ATHLETE: { color: '#2563EB', text: 'SPORTCHI', badgeBg: '#DBEAFE' },
    COACH: { color: '#0D9488', text: 'MURABBIY / HAKAM', badgeBg: '#CCFBF1' },
    MEDIA: { color: '#7C3AED', text: 'JURNALIST / PRESS', badgeBg: '#EDE9FE' },
    VOLUNTEER: { color: '#059669', text: 'VOLONTYOR', badgeBg: '#D1FAE5' },
    STAFF: { color: '#334155', text: 'TASHKILOTCHI', badgeBg: '#E2E8F0' },
  },
} as const;

export const Typography = {
  fontFamily: {
    heading: 'PlusJakartaSans-Bold',
    body: 'Inter-Regular',
    mono: 'JetBrainsMono-Bold',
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
