# The Artistry360 — Design System

Dark, cinematic, warm. Deep black surfaces, one orange accent, soft orange glows. Replaces the auto-generated `design-system/` folder (green CTA, Fira fonts), which did not match the brand and was removed.

## Logo

**Orbit A** is the one logo for the whole ecosystem: this site, voting, the Studio, stream.theartistry360.com and the app (Client decision, 29 Sep 2026). Guide and rules: [`brand/README.md`](brand/README.md).

- **In the UI** use `<BrandLogo />` from `src/components/ui/brand/`. It draws the logo inline from `brandLogoPaths.js` (generated, do not edit), coloured by the `brand` and `text-primary` tokens. The navbar uses `<BrandLogo intro />`: the orbit draws in, the A rises, the play button pops, the words rise, then the orbit turns 360 once. Hover turns it again. Styles and keyframes are under **Brand Logo** in `src/index.css`; all motion stops under reduced motion. Size it with a height class (`h-8 w-auto`).
- **Files** (SVG, PNG, animated SVG, zip) are in `public/brand/`, served at `/brand/...`.
- **Web icons** in `public/`: `favicon.ico`, `favicon.svg`, 16 and 32 px PNGs, `apple-touch-icon.png`, Android 192 and 512 px, `maskable-icon-512x512.png`, `site.webmanifest`, all linked from `index.html`.
- The old script logo ("The artistry realisation") and `src/assets/images/Logo.png` are retired.
- Wordmark font: Outfit, converted to outlines. UI font stays Quicksand.

## Tokens (`src/index.css` `@theme`)

| Role | Token | Value |
|---|---|---|
| Brand | `brand` / `brand-light` / `brand-dark` | `#f67d12` / `#ff9e44` / `#d96a0a` |
| Surfaces | `surface-primary` → `surface-card` | `#000` → `#1a1a1a` (primary, secondary, elevated, card) |
| Text | `text-primary` / `secondary` / `muted` / `disabled` | `#F8FAFC` / `#94A3B8` / `#64748B` / `#334155` |
| Borders | `border-default` / `subtle` / `hover` | `#1E293B` / `#333` / `#64748B` |
| Semantic | `success`, `danger`, `warning`, `info` (+ `-muted`) | green, red, amber, blue |
| Studio | `studio-bg`, `studio-sidebar`, `studio-header` | dashboard surfaces |
| Third-party | `mtn`, `airtel`, `whatsapp` | payment and share buttons only |

**Type:** Quicksand (Google Fonts) for everything; bold uppercase with wide tracking for eyebrows and buttons.

**Glow:** `shadow-[0_0_20px_color-mix(in_oklab,var(--color-brand)_30%,transparent)]`. Always derive from the token, never raw RGBA.

## Components

- `.btn` + `.btn-primary` (orange on black text; white on hover), `.btn-ghost`, `.btn-danger`. At least 44 px tall, focus outline in brand.
- `.input`: black field, subtle border, brand border and ring on focus.
- Cards: `rounded-2xl`/`3xl`, `border-white/5`–`/10`, `bg-surface-card/50` or elevated with backdrop blur.
- Status chips: pill, 10 px bold uppercase, tinted background + border from the semantic token (`utils/streaming.js`).

## Motion

- Hero entrance through `motion` (fade + rise, 0.8 s).
- Hover lifts and scales of 1.02–1.05, 200–300 ms.
- Carousels autoplay only when nobody is interacting.
- Everything stops under `prefers-reduced-motion`.

## Pre-delivery checklist

- Lucide icons only; no emoji icons.
- Visible focus everywhere.
- Pointer cursor on everything clickable, `not-allowed` when disabled. A base rule in `src/index.css` covers buttons, links, tabs, selects, checkboxes, radios and their labels; add `cursor-pointer` by hand only on other clickables (`<tr onClick>`, `<div onClick>`).
- Contrast at least 4.5:1 for body text.
- Check layouts at 375 / 768 / 1024 / 1440 px.
