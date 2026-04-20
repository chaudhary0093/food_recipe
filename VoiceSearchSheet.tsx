import { Platform } from 'react-native';

// Route image loads through the dev proxy on Android so they don't get
// killed by the same TLS issues that break the API fetches. See mealApi.ts.
export function rewriteImageUrl(uri?: string | null): string | undefined {
  if (!uri) return undefined;
  if (__DEV__ && Platform.OS === 'android' && uri.startsWith('https://www.themealdb.com/')) {
    return uri.replace('https://www.themealdb.com', 'http://10.0.2.2:9999');
  }
  return uri;
}
