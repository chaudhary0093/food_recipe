import type { Ingredient, Meal } from '@/types/meal';

// TheMealDB stores ingredients/measures as 20 separate string fields.
// Flatten them into a proper list and skip the empty slots.
export function extractIngredients(meal: Meal): Ingredient[] {
  const out: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (name && name.trim()) {
      out.push({ name: name.trim(), measure: (measure ?? '').trim() });
    }
  }
  return out;
}

// filter.php only returns id/name/thumbnail, so we fake a rating + chef
// deterministically from the id. Same id → same output, which keeps the
// cards stable across renders without storing state.
// TODO: swap these out if the API ever exposes real values.
export function syntheticRating(idMeal: string): number {
  const h = hash(idMeal, 31);
  const r = 3.8 + (h % 12) / 10;
  return Math.min(5, Math.round(r * 10) / 10);
}

const CHEFS = [
  'Chef John',
  'Spicy Nelly',
  'Mark Kelvin',
  'Laura Wilson',
  'Ava Turner',
  'Leo Garcia',
  'Mia Chen'
];

export function syntheticChef(idMeal: string): string {
  return CHEFS[hash(idMeal, 17) % CHEFS.length];
}

function hash(input: string, seed: number): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * seed + input.charCodeAt(i)) >>> 0;
  }
  return h;
}
