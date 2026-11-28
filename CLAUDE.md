# Le Carton d'Impro — notes for Claude Code

Expo SDK 58 / React Native 0.88 Android app for improv theatre referees. Specs: `docs/SPEC.md`, plan: `docs/PLAN.md`, libraries: `docs/LIBRAIRIES.md`, mockups: `maquettes/`. Read `AGENTS.md` (Expo rules: always `npx expo install`, never edit `android/`).

## Language rule (strict)
- All code is English: identifiers, stored values, comments, tests, commit messages, logs, `.bat` REM lines.
- Only user-facing text is French, and it lives in `src/i18n/fr.ts` (+ formatting helpers in `src/i18n/format.ts`). Seed content (`src/domain/seed.ts`) is the only other place with French.
- ESLint enforces it (`no-restricted-syntax` on accented literals outside `src/i18n`).

## Architecture
- `src/app/` — expo-router routes, thin screens. Tabs in `src/app/(tabs)/`.
- `src/domain/` — pure logic + types, unit-tested (`__tests__`). Timers are derived from `endsAt` timestamps, never from ticks.
- `src/stores/` — zustand stores persisted in MMKV (`localStorage` on web via `services/storage.web.ts`).
- `src/services/` — platform services with `*.web.ts` fallbacks (vibration, storage, background alerts, files, export/import).
- `src/features/` — feature components (match, themes, rules, teams, settings). `features/match/MatchEngine.tsx` fires vibrations.
- `src/ui/` — design system (tokens from `maquettes/DESIGN.md`), dialogs/toasts via `ui/feedback.ts` (no native `Alert`: it does nothing on web).

## Commands
- `npm run check` — typecheck + lint + tests (run before declaring work done).
- `start.bat` — launch menu (browser, USB phone, emulator, APK build).
- Windows' 260-char path limit breaks native C++ builds from deep folders: `plugins/withShortCxxPath.js` moves CMake staging dirs to `C:\rncxx` (override with `RN_CXX_ROOT`). Keep it in `app.json` plugins.
