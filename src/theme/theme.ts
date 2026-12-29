import { MD3LightTheme, type MD3Theme } from 'react-native-paper';

export const theme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#244FD5',
    background: '#F9F8F5',
    surface: '#FFFFFF',
    onBackground: '#182031',
    onSurface: '#182031',
    onSurfaceVariant: '#596173',
  },
  roundness: 3,
};
