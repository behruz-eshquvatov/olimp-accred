import { MD3LightTheme, configureFonts } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';
import { Colors } from './colors';

export const appTheme: MD3Theme = {
  ...MD3LightTheme,
  version: 3,
  roundness: 16,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.primary,
    onPrimary: Colors.onPrimary,
    primaryContainer: Colors.primaryContainer,
    onPrimaryContainer: Colors.onPrimaryContainer,
    secondary: Colors.secondary,
    onSecondary: Colors.onSecondary,
    secondaryContainer: Colors.secondaryContainer,
    onSecondaryContainer: Colors.onSecondaryContainer,
    tertiary: Colors.tertiary,
    tertiaryContainer: Colors.tertiaryContainer,
    onTertiaryContainer: Colors.onTertiaryContainer,
    surface: Colors.surface,
    surfaceVariant: Colors.surfaceContainer,
    onSurface: Colors.onSurface,
    onSurfaceVariant: Colors.onSurfaceVariant,
    background: Colors.surfaceContainerLow,
    onBackground: Colors.onSurface,
    outline: Colors.outline,
    outlineVariant: Colors.outlineVariant,
    error: Colors.status.denied.accent,
    onError: Colors.onPrimary,
    errorContainer: Colors.status.denied.container,
    onErrorContainer: Colors.status.denied.onContainer,
    elevation: {
      level0: 'transparent',
      level1: Colors.surfaceContainerLow,
      level2: Colors.surfaceContainer,
      level3: Colors.surfaceContainerHigh,
      level4: Colors.surfaceContainerHighest,
      level5: Colors.surfaceContainerHighest,
    },
  },
  fonts: configureFonts({ config: { fontFamily: 'System' } }),
};
