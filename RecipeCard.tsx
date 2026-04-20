import { Platform, TextStyle } from 'react-native';

export const palette = {
  accent: '#1ABC9C',
  accentDark: '#148F77',
  accentSoft: '#E6F7F3',

  background: '#FFFFFF',
  backgroundMuted: '#F6F7F9',
  surface: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.55)',

  textPrimary: '#0F1B2D',
  textSecondary: '#6B7280',
  textMuted: '#9AA3AF',
  textOnDark: '#FFFFFF',

  border: '#E5E7EB',
  divider: '#EEF0F3',

  danger: '#E74C3C',
  warning: '#F5B041',
  star: '#F5B041',

  cardShadow: 'rgba(15, 27, 45, 0.08)'
};

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999
};

export const spacing = (n: number) => n * 4;

const fontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System'
});

type Variant =
  | 'displayLg'
  | 'titleLg'
  | 'titleMd'
  | 'titleSm'
  | 'body'
  | 'bodySm'
  | 'caption'
  | 'label';

export const typography: Record<Variant, TextStyle> = {
  displayLg: { fontFamily, fontSize: 28, fontWeight: '700', letterSpacing: -0.3 },
  titleLg: { fontFamily, fontSize: 22, fontWeight: '700', letterSpacing: -0.2 },
  titleMd: { fontFamily, fontSize: 18, fontWeight: '700' },
  titleSm: { fontFamily, fontSize: 15, fontWeight: '600' },
  body: { fontFamily, fontSize: 14, fontWeight: '500' },
  bodySm: { fontFamily, fontSize: 13, fontWeight: '500' },
  caption: { fontFamily, fontSize: 12, fontWeight: '500' },
  label: { fontFamily, fontSize: 13, fontWeight: '600' }
};

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: palette.cardShadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 1,
      shadowRadius: 16
    },
    android: { elevation: 3 },
    default: {}
  }),
  subtle: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6
    },
    android: { elevation: 1 },
    default: {}
  })
};
