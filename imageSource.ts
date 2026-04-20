// Common filler words we drop before running a name search.
// Short + curated on purpose – we'd rather keep a useful keyword than
// strip everything down to an empty string.
const STOP_WORDS = new Set([
  'show', 'me', 'find', 'please', 'some', 'any',
  'a', 'an', 'the',
  'recipe', 'recipes', 'food', 'dish', 'dishes',
  'of', 'for', 'with', 'about',
  'want', 'would', 'like',
  'search', 'look', 'up'
]);

const normalise = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tokenise = (value: string) =>
  normalise(value)
    .split(' ')
    .filter((t) => t && !STOP_WORDS.has(t));

export type RoutedQuery =
  | { kind: 'category'; category: string; original: string }
  | { kind: 'keyword'; keyword: string; original: string };

// If the transcript mentions a known category (e.g. "Seafood"), hit the
// category filter endpoint. Otherwise fall back to a name search with the
// filler words stripped out.
export function routeVoiceQuery(
  transcript: string,
  categories: string[]
): RoutedQuery {
  const original = transcript.trim();
  const haystack = ` ${normalise(original)} `;

  // Longest first so "White Rice" wins over "Rice" if both ever existed.
  const matched = categories
    .slice()
    .sort((a, b) => b.length - a.length)
    .find((c) => haystack.includes(` ${normalise(c)} `));

  if (matched) {
    return { kind: 'category', category: matched, original };
  }

  const keyword = tokenise(original).join(' ');
  return {
    kind: 'keyword',
    keyword: keyword || normalise(original),
    original
  };
}
