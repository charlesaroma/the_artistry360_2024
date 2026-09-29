# 06 — UI Kit

`src/components/ui/`. Anything used by two or more pages lives here.

| Component | Use |
|---|---|
| `Button` | `variant` = `primary` / `ghost` / `danger`, `loading` shows a spinner and sets `aria-busy` |
| `Field` | Label + control + hint + error. Pass `input={register("x")}`; `as="textarea"`; `options=[{value,label}]` renders a select |
| `Modal` | Portal dialog: `role="dialog"`, `aria-modal`, Escape closes, body scroll locks. `size` = `sm` / `md` / `lg`, optional `footer`. `dismissable={false}` blocks every way of closing |
| `ConfirmDialog` | Destructive confirmation on top of `Modal`; `loading` locks it while the mutation runs |
| `Carousel` | Scroll-snap track; `slideClassName` sets width per breakpoint; `autoplay` ms (pauses on hover, focus, hidden tab and reduced motion); `arrows` |
| `TypingText` | Typing effect; screen readers get the full phrase list once; reduced motion shows the first phrase |
| `PageLoader` | Suspense and loading fallback that keeps the page height |
| `Icon` | Renders an icon component passed as data: `<Icon icon={item.icon} />` |
| `BrandIcons` | `YouTube`, `Instagram`, `Facebook`, `XBrand`, `TikTok`, `WhatsApp` (Simple Icons, CC0) |

Auth components are Studio-only and live in `StudioDashboard/components/auth/`: `AuthCard` (the admin door's frame) and `RequireAuth` (the Studio guard). The public site has no login pages.

Component CSS classes in `index.css`: `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.input`, and the `no-scrollbar` utility.
