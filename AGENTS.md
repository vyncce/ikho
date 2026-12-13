<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

## ikho Agent Harness & Engineering Rules

Read [`docs/TECHNICAL.md`](./docs/TECHNICAL.md) before making architectural changes.

### 1. Critical Invariants (Never Break)
1. **Dual-Target Parity (`/` and `/ipad`)**:
   - Any user-facing feature (profiles, view modes, discovery, favicons, i18n) must be evaluated for both `/` and `/ipad`.
   - **`src/app/ipad/route.ts` MUST remain 100% pure ES5 JavaScript + classic CSS3**:
     - NO `const`, `let`, arrow functions, template literals, spread syntax, `?.`, `??`, or `fetch()`.
     - NO Tailwind v4, `oklch()`, or CSS `gap` on Flexbox.
     - Audio `play()` MUST be triggered synchronously inside click/touch handlers for iOS 10 Safari.
2. **Profile Isolation (`RadioProfile`)**:
   - `SYSTEM_PROFILE_ID` (`'system'`) is read-only: never allow renaming, deleting, or mutating its `stationIds` or `favoriteIds`.
   - `customStations` is global; `favoriteIds`, `cardViewMode`, `lastStationId`, and `filters` are scoped per custom profile.
3. **Internationalization (EN default + FR)**:
   - English (`'en'`) is the default locale.
   - Every new UI string must be added to both `en` and `fr` in `src/lib/i18n.ts` (and `I18N` in `src/app/ipad/route.ts` when applicable).
4. **Audio Engine CORS Fallback**:
   - Never break the `useAudioEngine.ts` automatic fallback when Icecast/Shoutcast streams lack `Access-Control-Allow-Origin`.

### 2. Mandatory Verification Before Completion
Run after every code change:
- `npm run typecheck` (`tsc --noEmit` must exit 0)
- `npm run build` (`next build` must exit 0)

### 3. Mandatory Release Notes Policy
Every feature, bugfix, or breaking change MUST be recorded in [`RELEASE_NOTES.md`](./RELEASE_NOTES.md) using:
```bash
npm run release-note -- --type feat --scope <area> --message "<concise English summary>"
```
Or by updating the `[Unreleased]` / version section in `RELEASE_NOTES.md` directly.

