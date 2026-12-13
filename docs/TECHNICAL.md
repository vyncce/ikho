# ikho — Technical Documentation

## 1. Overview & Stack
**ikho** is a dual-target web radio portal built with:
- **Next.js 16.5.1** (App Router, Turbopack, `proxy.ts`)
- **React 19** with **React Compiler** (`reactCompiler: true` in `next.config.ts`)
- **TypeScript 5** (strict mode: `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters`)
- **Tailwind CSS v4** (modern app `/` only)
- **Zustand v5** (`persist` middleware backed by `localStorage`)
- **hls.js**, **Recharts v3**, **jsPDF v3**, **lucide-react**

---

## 2. Dual-Target Architecture (`/` vs `/ipad`)

### Modern Portal (`/`)
- Entry: `src/app/page.tsx` → `src/components/radio/RadioPortalClient.tsx`.
- Full-featured SPA with Web Audio spectrum analyzer (`AnalyserNode` + automatic CORS-free fallback), Recharts analytics, M3U8/PDF import-export, Radio Browser discovery, and keyboard shortcuts.

### Legacy iPad 4 / iOS 10.3.4 Portal (`/ipad`)
- Entry: `src/app/ipad/route.ts` (static Route Handler serving self-contained HTML5/CSS3/ES5 JS).
- **Why a Route Handler?** Next.js 16 injects a modern ES2022/React 19 client bundle on standard React pages, which fails with `SyntaxError` on Safari 10 (iOS 10.3.4).
- **Constraints enforced in `/ipad`:**
  - Pure **ES5** JavaScript (`var`, `function`, `XMLHttpRequest`, no `const`/`let`, no arrow functions, no template literals, no `fetch`).
  - Classic **CSS3** (no Tailwind v4, no `oklch()`, no `gap` on Flexbox).
  - Synchronous `audio.play()` inside click/touch handlers (required by iOS 10 Safari).
  - Native `<audio>` HLS/MP3/AAC playback (no `hls.js`, no `AudioContext`).
  - Shares `DEFAULT_STATIONS` and `STATION_CATEGORIES` directly from `src/data/default-stations.ts`.
- **Auto-redirect (`src/proxy.ts`)**:
  - Uses Next.js 16 `proxy.ts` convention to redirect iOS User-Agents with major OS version `<= 10` to `/ipad`.
  - Users can bypass with `/?modern=1` (persisted via `ikho_prefer_modern` cookie).

---

## 3. State Management & Profile Contexts (`PROFILE`)
- Store: `src/store/useRadioStore.ts` (`ikho-radio-storage-v1` in `localStorage`).
- **Profile / Context Model (`RadioProfile` in `src/types/radio.ts`)**:
  - **`System Profile`** (`SYSTEM_PROFILE_ID = 'system'`): hardcoded, read-only (cannot be renamed/deleted, favorites and station list are fixed to `DEFAULT_STATIONS`).
  - **Custom Profiles**: each stores its own `stationIds`, `favoriteIds`, `cardViewMode` (`'standard' | 'minimal'`), `lastStationId`, and `filters`.
  - **Global Custom Catalog**: `customStations` is shared across all profiles so user-added or discovered stations can be assigned to any profile.
- On `/ipad`, the same profile isolation model is mirrored in ES5 (`ikho_ipad_profiles_v1`, `ikho_ipad_active_profile_v1`).

---

## 4. Radio Browser Discovery API (`/api/discover`)
- Route: `src/app/api/discover/route.ts` (dynamic server route).
- Queries `api.radio-browser.info` with automatic mirror fallback (`de1`, `nl1`, `at1`) and 6s timeout.
- Supports `q`, `country`, `tag`, `limit`, and `iosCompatible=1` (filters to `MP3`, `AAC`, `HLS` only).
- Avoids client-side CORS issues and allows `/ipad` to search worldwide stations via plain `XMLHttpRequest`.

---

## 5. Favicons & Card Layouts
- Helper: `src/lib/station-favicon.ts` (`getStationFaviconUrl`) uses `station.logoUrl` or derives a 64px favicon from `station.websiteUrl`, with automatic fallback to the station's accent color & monogram on `onerror`.
- **Single-column layout**: cards render in a 1-column list with a per-profile toggle between **Standard** (compact horizontal row + 1-line description) and **Minimal** (single thin row: play button, name, `LIVE` badge, favorite).

---

## 6. Internationalization (i18n EN / FR)
- Modern app: `src/lib/i18n.ts` (`getTranslations(locale)`) + `locale: 'en' | 'fr'` in `useRadioStore` (default: `'en'`).
- Legacy `/ipad`: inline ES5 `I18N` dictionary (`en` / `fr`, default `'en'`, persisted in `ikho_ipad_locale_v1`).
- Switcher button (`EN / FR`) in the header/topbar on both `/` and `/ipad`.

---

## 7. Verification & Release Notes Workflow
```bash
npm run typecheck      # TypeScript strict check (tsc --noEmit)
npm run build          # Next.js 16 production build (Turbopack)
npm run release-note   # Append an entry to RELEASE_NOTES.md
```
- **Vercel Deployment Note**: iOS 10.3.4 lacks Let's Encrypt `ISRG Root X1` by default; install the `ISRG Root X1` profile on the iPad 4 for HTTPS access to `*.vercel.app`.
