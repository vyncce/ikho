# Release Notes — ikho

All notable changes to **ikho** are documented in this file.
Use `npm run release-note -- --type <feat|fix|chore|docs> --scope <scope> --message "<summary>"` to append a new entry.

---

## [1.5.0] — 2026-12-13
### Added
- **header** — Add Profile tab to the left of Radios tab in Header to display ProfileBar standalone
- **station-modal** — Add White (#ffffff) and None (Sans) accent color options on / and /ipad
- **theme** — Add selectable Light/Dark theme switcher next to language toggle on / and /ipad
- **station-modal** — Add Favicon URL field with live mini preview and Auto fill from website on / and /ipad
- **i18n (EN / FR)** — `src/lib/i18n.ts`, `src/store/useRadioStore.ts`, `src/app/ipad/route.ts`: Translated entire application to English by default with live `EN / FR` switcher on both `/` and `/ipad`.
- **Technical Documentation & Agent Harness** — `docs/TECHNICAL.md`, `AGENTS.md`: Added architecture guide, iOS 10 ES5 invariants, verification checklist, and automated release-note workflow (`scripts/release-note.mjs`).

### Changed
- **profile** — Shorten Add stream button label to Stream
- **profile** — Make Backup/Import/Export button icon-only in ProfileBar
- **profile** — Shorten New profile button label to New (Nouveau in FR) on / and /ipad
- **grid** — Move icon-only Reset button right next to My Streams filter tab
- **grid** — Shorten Favorites filter tab label to Fav on / and /ipad
- **header** — Optimize top header for mobile, show active profile name, and move EN/FR, theme, M3U/PDF, and Add stream into ProfileBar
- **grid** — Remove redundant ikho Catalog (BUILT_IN) origin tab to align with System Profile and /ipad
- **PROFILE Naming** — `src/components/radio/ProfileBar.tsx`, `src/app/ipad/route.ts`: Renamed *Profils & Contextes* section to **PROFILE** (`PROFIL` in French).

### Fixed
- **theme** — Keep Play/Pause/Loader icons white on station row buttons in light theme
- **ipad** — Fix JS syntax errors in /ipad template literal caused by regex literal slashes and unescaped onerror quotes
- **header** — Keep top header sticky on all screen sizes including mobile
- **grid** — Compact spacing and sizing of All, Fav, My Streams, and Reset buttons to fit on one mobile row
- **header** — Stack 4-tab switcher full-width below brand on mobile and disable sticky header on small screens
- **discover** — Match discovered stations against active profile and allow adding existing catalog streams into active custom profile
- **profile** — Scope All station counter in StationGrid and /ipad to active profile stations instead of global catalog

---

## [1.4.0] — 2026-12-13
### Added
- **User Profiles & Contexts (`RadioProfile`)** — `src/types/radio.ts`, `src/store/useRadioStore.ts`, `src/components/radio/ProfileBar.tsx`, `src/app/ipad/route.ts`: Replaced standalone playlists with full isolated profiles (`System Profile` read-only + custom profiles with dedicated station list, favorites, view mode, filters, and last played station).
- **Station Favicons** — `src/lib/station-favicon.ts`, `src/components/radio/StationCard.tsx`, `src/components/player/PlayerDock.tsx`, `src/components/radio/DiscoverStations.tsx`, `src/app/ipad/route.ts`: Displayed radio favicons in button backgrounds and in the active player bar with monogram fallback.

---

## [1.3.0] — 2026-12-13
### Added
- **Radio Browser Integration** — `src/app/api/discover/route.ts`, `src/components/radio/DiscoverStations.tsx`, `src/app/ipad/route.ts`: Added worldwide radio search with mirror fallback, `iosCompatible=1` filter (MP3/AAC/HLS), instant playback, and 1-click addition to custom streams/active profile.

---

## [1.2.0] — 2026-12-13
### Changed
- **Single-Column & Minimal View Mode** — `src/components/radio/StationGrid.tsx`, `src/components/radio/StationCard.tsx`, `src/app/ipad/route.ts`: Switched station cards to a 1-column compact horizontal layout with a persisted **Standard / Minimal** view toggle.

---

## [1.1.0] — 2026-12-12
### Added
- **iPad 4 / iOS 10.3.4 Legacy Mode (`/ipad`)** — `src/app/ipad/route.ts`, `src/proxy.ts`: Built self-contained ES5/CSS3 kiosk radio portal for Safari 10 with automatic User-Agent redirect for iOS ≤ 10 and `/?modern=1` bypass.

---

## [1.0.0] — 2026-10-18
### Added
- **Initial Release** — Next.js 16, React 19, Zustand v5, Tailwind CSS v4, 24 built-in stations, hybrid Web Audio spectrum engine with CORS fallback, M3U8/PDF import-export, Recharts analytics, and keyboard shortcuts.
