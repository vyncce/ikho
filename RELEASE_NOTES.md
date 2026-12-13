# Release Notes — ikho

All notable changes to **ikho** are documented in this file.
Use `npm run release-note -- --type <feat|fix|chore|docs> --scope <scope> --message "<summary>"` to append a new entry.

---

## [1.5.0] — 2026-12-13
### Added
- **ui** — Replace Minimal/Standard view toggle button with gear settings icon on / and /ipad
- **ipad** — Freeze topbar and player card on /ipad with scrollable catalog container
- **catalog** — Remove obsolete My Streams filter from /, /ipad, Analytics, and PDF export
- **catalog** — Allow editing and deleting System stations on / and /ipad and add Reset to System button in Import/Export modal
- **grid** — Add Recents filter button next to My Streams to list recently listened stations on / and /ipad
- **catalog** — Add 9 missing stations (Ibiza Sonica channels, Radio X variants, France Bleu Provence, France Culture) to System Profile
- **catalog** — Add Radio Manouche (radiomanouche.com) to System Profile default stations
- **catalog** — Add DKFM Shoegaze Radio (decayfm.com) to System Profile default stations
- **catalog** — Add verified Ibiza Sonica channels (Ibiza Sonica 95.2 FM, Sonicalm, Blue Marlin Ibiza) to System Profile
- **catalog** — Add Jazz Radio Manouche to System Profile default stations
- **catalog** — Add JSM Radio (Jazz Swing Manouche) to System Profile default stations
- **profile** — Display active profile station list below ProfileBar in Profile tab
- **catalog** — Add Worldwide FM, Fip Jazz, BBC Radio 6 Music, and Fip Electro to System Profile default stations
- **header** — Add Profile tab to the left of Radios tab in Header to display ProfileBar standalone
- **station-modal** — Add White (#ffffff) and None (Sans) accent color options on / and /ipad
- **theme** — Add selectable Light/Dark theme switcher next to language toggle on / and /ipad
- **station-modal** — Add Favicon URL field with live mini preview and Auto fill from website on / and /ipad
- **i18n (EN / FR)** — `src/lib/i18n.ts`, `src/store/useRadioStore.ts`, `src/app/ipad/route.ts`: Translated entire application to English by default with live `EN / FR` switcher on both `/` and `/ipad`.
- **Technical Documentation & Agent Harness** — `docs/TECHNICAL.md`, `AGENTS.md`: Added architecture guide, iOS 10 ES5 invariants, verification checklist, and automated release-note workflow (`scripts/release-note.mjs`).

### Changed
- **ui** — Set Minimal card view mode as default on / and /ipad
- **catalog** — Remove multi-profile management across / and /ipad; use unified default playlist customizable via favorites and custom streams
- **catalog** — Remove Ibiza Sonica stations from System Profile default stations
- **header** — Move icon-only Import/Export button to the right of the search bar in top Header
- **catalog** — Set custom favicon logoUrl for JSM Radio in default stations
- **theme** — Set default station accentColor to white (#ffffff) for System list, new streams, and Discover results
- **catalog** — Rebuild System Profile default station list with Radio Meuh, France Info, France Inter, and Radio Nova
- **profile** — Shorten Add stream button label to Stream
- **profile** — Make Backup/Import/Export button icon-only in ProfileBar
- **profile** — Shorten New profile button label to New (Nouveau in FR) on / and /ipad
- **grid** — Move icon-only Reset button right next to My Streams filter tab
- **grid** — Shorten Favorites filter tab label to Fav on / and /ipad
- **header** — Optimize top header for mobile, show active profile name, and move EN/FR, theme, M3U/PDF, and Add stream into ProfileBar
- **grid** — Remove redundant ikho Catalog (BUILT_IN) origin tab to align with System Profile and /ipad
- **PROFILE Naming** — `src/components/radio/ProfileBar.tsx`, `src/app/ipad/route.ts`: Renamed *Profils & Contextes* section to **PROFILE** (`PROFIL` in French).

### Fixed
- **audio** — Prevent stale CORS fallback play() rejection from showing false stream error while radio plays
- **ipad** — Brighten station favicons in /ipad list by removing dark scrim overlay
- **ipad** — Use position fixed header wrapper on /ipad so topbar and player stay pinned on iOS 10 Safari scroll
- **analytics** — Fix duplicate React key error in ListeningAnalytics top stations bar chart
- **ui** — Place Reset to System radios bar at top of Import/Export modal for immediate visibility
- **profile** — Show My Streams only on System Profile and auto-assign new streams created via Stream modal to active custom profile on / and /ipad
- **discover** — Allow toggling (add/remove) station in active custom profile using the same button in Discover on / and /ipad
- **profile** — Scope All, Fav, and My Streams filters and counters strictly to active profile stationIds on / and /ipad
- **profile** — Allow toggling and persisting favorites in System Profile on / and /ipad while keeping station list read-only
- **theme** — Keep Play/Pause/Loader icons white on station row buttons in light theme
- **ipad** — Fix JS syntax errors in /ipad template literal caused by regex literal slashes and unescaped onerror quotes
- **header** — Keep top header sticky on all screen sizes including mobile
- **grid** — Compact spacing and sizing of All, Fav, My Streams, and Reset buttons to fit on one mobile row
- **header** — Stack 4-tab switcher full-width below brand on mobile and disable sticky header on small screens
- **discover** — Match discovered stations against active profile and allow adding existing catalog streams into active custom profile
- **profile** — Scope All station counter in StationGrid and /ipad to active profile stations instead of global catalog

### Maintenance
- **ipad** — Remove leftover unused profile i18n keys from /ipad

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
