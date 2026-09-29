# 13 — QA & Polish

## Verified (29 Sept 2026, dev server, headless Chrome via Playwright)

- Every public route (`/`, `/about`, `/classes`, `/profile`, `/gallery`, all voting routes, `/organizer/signup`, `/contact`, `/voting-terms`) renders with no console or page errors. `/login` is a 404: the public site has no login.
- `/studio` redirects a signed-out visitor to `/studio/login`. The demo login lands on `/studio`, and all twelve Studio routes load.
- Adding a category in Streaming › Types & Categories lists it at once (refetched through `meta.invalidates`), and deleting it removes it.
- Signing out returns to the admin door, and the guard holds.
- Only `["site", …]` queries are persisted to `a360:query-cache`, before and after using the Studio.
- Typecheck, lint and build pass.

## Verified (25 Sept 2026, production build under `vite preview`, headless Chrome)

- Every public route renders its heading, with no console or page errors. Checked routes: `/`, `/about`, `/classes`, `/profile`, `/profile/:id`, `/gallery`, all voting routes, `/organizer/signup`, `/contact`, both legal pages, all auth pages, and a 404.
- The contact form shows all five validation errors on an empty submit.
- `/admin/talent` redirects to `/studio/login`; the demo login lands on `/studio`; all seven modules load (Overview, Streaming, Talent, Voting, News & Events, Gallery, Settings).
- Streaming upload with a recorded WebM:
  - The draft title was taken from the file name, and the duration (0:02) was read from the file.
  - The transfer was running (44%) by the Details step, and the dock was visible.
  - The PPV-without-price error fired.
  - Saving closed the wizard and added a row, which went Uploading, then Processing, then Ready.

## Checklist per change

- [ ] `npm run typecheck`: 0 errors
- [ ] `npm run lint`: 0 errors
- [ ] `npx vite build`
- [ ] Touched routes clicked through at 375 px and 1440 px
- [ ] Keyboard only: every control reachable, focus visible, Escape closes dialogs
- [ ] Reduced motion: no autoplay, no typing animation
- [ ] No hex colours in `pages/`, `components/`, `StudioDashboard/`

## Known gaps

- `/profile/:id` and `/gallery` have no `<h1>`.
- `BoostPaymentModal` (234 lines) and `pages/6.voting/voting.jsx` still carry the pre-restructure structure and some long class strings; revise with the PesaPal work.
- The Studio Settings page saves nothing (local state only).
- Some public copy is placeholder (Unsplash images, sample profiles), pending client content (MOU 8.1).
- There is no automated test suite yet. The smoke runs above were one-off Playwright scripts; worth committing them as a suite in Phase 4 QA.
- Studio › Library edits (films, series, episodes) do not reach the stream site until the API exists; each side reads its own seed.
- Many seed posters are headshots; replace them with frames or proper artwork for the flagship films (`09-streaming.md`, Posters).

## Seed dates

Campaign seeds end between October and December 2026. Mock dates go stale: when "0d left" or "Voting Closed" shows on a live campaign, move the seed dates forward and bump the store key in `store/tanstackStore/services/store/collectionStore.ts`.
