import { Platform } from 'react-native';

import type {
  Meal,
  MealCategory,
  MealCategorySummary,
  MealSummary
} from '@/types/meal';

// Android dev builds go through the loopback proxy (see scripts/dev-proxy.js)
// because some networks break TLS to themealdb.com from the emulator.
// Override with EXPO_PUBLIC_MEALDB_BASE_URL if you want to force the direct URL.
const BASE_URL =
  process.env.EXPO_PUBLIC_MEALDB_BASE_URL ??
  (__DEV__ && Platform.OS === 'android'
    ? 'http://10.0.2.2:9999/api/json/v1/1'
    : 'https://www.themealdb.com/api/json/v1/1');

type MealsEnvelope<T> = { meals: T[] | null };

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${BASE_URL}${path}`;
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error(`Request failed (${res.status}) for ${path}`);
    }
    return (await res.json()) as T;
  } catch (err) {
    const e = err as Error;
    if (e.name !== 'AbortError') {
      console.warn(`[mealApi] ${e.name}: ${e.message} (url=${url})`);
    }
    throw err;
  }
}

export const mealApi = {
  async searchByName(query: string, signal?: AbortSignal): Promise<Meal[]> {
    const data = await request<MealsEnvelope<Meal>>(
      `/search.php?s=${encodeURIComponent(query.trim())}`,
      signal
    );
    return data.meals ?? [];
  },

  async filterByCategory(
    category: string,
    signal?: AbortSignal
  ): Promise<MealSummary[]> {
    const data = await request<MealsEnvelope<MealSummary>>(
      `/filter.php?c=${encodeURIComponent(category)}`,
      signal
    );
    return data.meals ?? [];
  },

  async listCategoryNames(signal?: AbortSignal): Promise<string[]> {
    const data = await request<MealsEnvelope<MealCategorySummary>>(
      `/list.php?c=list`,
      signal
    );
    return (data.meals ?? []).map((c) => c.strCategory);
  },

  async listCategories(signal?: AbortSignal): Promise<MealCategory[]> {
    const data = await request<{ categories: MealCategory[] }>(
      `/categories.php`,
      signal
    );
    return data.categories ?? [];
  },

  async getById(id: string, signal?: AbortSignal): Promise<Meal | null> {
    const data = await request<MealsEnvelope<Meal>>(
      `/lookup.php?i=${encodeURIComponent(id)}`,
      signal
    );
    return data.meals?.[0] ?? null;
  }
};
