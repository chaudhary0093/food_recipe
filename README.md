# RecipeBook

A small React Native app that browses, filters and voice-searches recipes
from [TheMealDB](https://www.themealdb.com/api.php). Built as an assignment,
so scope is deliberately narrow — three API endpoints, a clean
browse → search → detail flow, and a voice search that figures out whether
you asked for a category ("seafood") or a specific dish ("arrabiata").

## Running it

Needs Node 18+, Expo CLI, and Xcode or Android Studio.

```bash
npm install
npx expo prebuild      # generates ios/ and android/
npm run android        # or: npm run ios
```

Voice search uses `@react-native-voice/voice`, which has a native module, so
**this doesn't work in Expo Go** — the commands above build a dev client.
`npx expo start` still works if you only want to see the UI; the voice sheet
degrades gracefully.

## Voice search

Native speech-to-text → tiny router → one of two endpoints. No LLM.

- If the transcript contains any name from `/list.php?c=list` (longest match
  wins), it's routed to `/filter.php?c=...`.
- Otherwise filler words are stripped and it's sent to `/search.php?s=...`.

The sheet shows the router's decision as a chip before you commit. If the
recognizer errors out (or the emulator has no mic), it reveals a text input
that runs through the same router — handy for demos without a working mic.

## Android dev notes

Two things bite only on Android:

**TLS on corp networks.** A VPN that intercepts TLS breaks `fetch()` from the
emulator with an opaque "Network request failed". Run `npm run dev-proxy` and
the app auto-routes through it in dev (`mealApi.ts`, `imageSource.ts`). iOS
and release builds are unaffected.

**Emulator mic.** The macOS emulator ships with the host mic off. After it
boots, run `npm run emulator-mic` and allow the permission prompt. Not needed
on a real device.

## Scripts

```
npm run android / ios    build & launch dev client
npm run start            Metro bundler
npm run dev-proxy        loopback proxy for TheMealDB (Android dev only)
npm run emulator-mic     flip host mic on a running Android emulator
npm run prebuild         regenerate native projects
npm run typecheck        tsc --noEmit
```

## APIs used

Only the three from the brief — `search.php`, `filter.php`, `list.php`. The
detail screen also hits `lookup.php` to expand a meal summary into full
ingredient/instruction data.

## Layout

```
src/
├── components/   RecipeCard, SearchField, VoiceSearchSheet, …
├── hooks/        useSpeechRecognition (wraps @react-native-voice/voice)
├── navigation/   Root stack + typed params
├── screens/      Home, Search, RecipeDetail
├── services/     mealApi.ts
├── theme/        palette / spacing / typography tokens
├── types/        API response types
└── utils/        router, ingredient extraction, dev url rewriting
```

`filter.php` only returns id/name/thumbnail, so the cards' rating and chef
are generated deterministically from the meal id (see `utils/meal.ts`) —
one-line swaps if the API ever exposes the real values.
