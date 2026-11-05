# 02 — Dependencies

**Rule:** a package earns its place by doing something the platform or an existing package cannot. Versions match belioras where both use a package.

## Runtime

| Package | Version | Why |
|---|---|---|
| `react`, `react-dom` | ^19.2.8 | UI |
| `react-router-dom` | ^7.18.2 | Routing, `lazy` pages |
| `@tanstack/react-query` | ^5.104.0 | Server state: caching, invalidation, prefetch (`14-state-management.md`) |
| `@tanstack/react-query-persist-client`, `@tanstack/query-async-storage-persister` | ^5.104.0 | Public (`["site", …]`) queries survive a reload; keep on the same version as `react-query` so there is one query core |
| `@tanstack/react-table` | ^8.21.3 | Studio tables (`StudioTable`) |
| `react-hook-form` | ^7.85.0 | Forms |
| `@hookform/resolvers`, `zod` | ^5.9.1, ^4.6.5 | Schema validation |
| `tailwindcss`, `@tailwindcss/vite` | ^4.3.3 | Styling, configured in CSS (no config file) |
| `clsx`, `tailwind-merge` | ^2.1.1, ^3.6.0 | `cn()` |
| `lucide-react` | ^1.33.0 | Icons. It has no brand marks; those are in `components/ui/BrandIcons.jsx` (Simple Icons, CC0) |
| `motion` | ^13.1.1 | Entrance animation (hero); honours reduced motion via `MotionConfig` |

## Dev

`vite` ^8.2.0, `@vitejs/plugin-react` ^6.0.4, `eslint` ^10.8.0 with `@eslint/js`, `eslint-plugin-react-hooks` ^7.1.1, `eslint-plugin-react-refresh` ^0.5.3, `@tanstack/eslint-plugin-query` (enabled, `flat/recommended`), `@tanstack/react-query-devtools` (renders nothing in production), `typescript` and `typescript-eslint` (the store layer), `globals`, `@types/react*`.

## Removed in the restructure (Sept 2026)

| Was | Replaced by |
|---|---|
| `@iconify/react`, `iconify` | `lucide-react` + `BrandIcons` |
| `formik`, `yup` | `react-hook-form` + `zod` |
| `react-slick`, `slick-carousel` | `components/ui/Carousel` (native scroll-snap) |
| `react-typed` | `components/ui/TypingText` |
| `react-scroll` | `scrollIntoView({ behavior: "smooth" })` |
| `eslint-plugin-react` | not needed with the React 19 JSX runtime |

## Config

- `vite.config.js`: `@` points to `src`, the dev proxy sends `/api` to `http://localhost:5000`, and `__APP_BUILD__` (Netlify's `COMMIT_REF`) busts the persisted cache per deploy.
- `tsconfig.json`: the same alias, `strict` for `.ts`, `allowJs` for the `.jsx` UI; `npm run typecheck`. `src/vite-env.d.ts` types the env and `__APP_BUILD__`.
- `.env.development` and `.env.production` (committed) say where the API is: `npm run dev` uses the local server (`VITE_API_BASE_URL` empty, so the Vite proxy sends `/api` to `:5000`; `VITE_REALTIME_URL=http://localhost:5000`), `npm run build` uses `https://api.theartistry360.com` for both. Both set `VITE_API_MOCKS=false`. `.env.example` lists what goes in `.env.local`: only the Google and Apple sign-in ids. `.env.local` wins over both mode files.
- `public/_redirects`: SPA fallback. Add `/api/*  https://api.theartistry360.com/api/:splat  200!` when the API is live.

## Still to add, with the backend

- `tus-js-client`, for real resumable uploads to the video provider (`09-streaming.md`).
- `hls.js`, on the streaming client rather than here.
