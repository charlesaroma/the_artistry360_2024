# 08 — Studio Dashboard

The admin for everything on theartistry360.com and the streaming site (MOU 3C). It lives in `src/StudioDashboard/` (directly under `src`, never inside `pages/`), is mounted at `/studio`, and is guarded by the `staff` realm.

## Shell

| File | Role |
|---|---|
| `StudioLayout.jsx` | Wraps everything in `UploadsProvider`; sidebar + header + a scrolling main pane with `Suspense`; `UploadDock` |
| `components/sidebar/StudioSidebar.jsx`, `StudioNavList.jsx` | Desktop rail and mobile drawer, driven by `STUDIO_NAV` |
| `components/header/StudioHeader.jsx` | "View site", `NotificationsMenu`, `ProfileMenu` (shows the signed-in staff user; logs out for real) |
| `components/StudioTable.jsx` | TanStack table: sorting, global filter, pagination |
| `components/UploadProgress.jsx`, `UploadDock.jsx` | See `09-streaming.md` |
| `lib/constants.jsx` | `STUDIO_NAV` (sidebar order = folder numbers), notifications seed |
| `lib/useCollection.js` | List + create/update/remove over React Query with stable callbacks |
| `lib/useClickOutside.js` | Menus close on outside click or Escape |
| `lib/media.js` | Browser-side video metadata, frame capture, image downscale |
| `lib/uploads/` | `UploadsProvider`, `UploadsContext`, `useUploads` |
| `StudioPages.jsx` | Lazy barrel for the shell and every module |

## Modules (sidebar order)

| Folder | Route | What it manages |
|---|---|---|
| `1.overview` | `/studio` | KPIs, quick actions, activity, recent inquiries |
| `2.streaming` | `/studio/streaming` | Streaming library, uploads, live classes, video types and categories |
| `3.talent` | `/studio/talent` | Talent roster (public alias vs private real name), CSV export |
| `4.voting` | `/studio/voting` | Campaigns: create, Live/Completed toggle, detail |
| `5.news` | `/studio/news` | News & events articles |
| `6.gallery` | `/studio/gallery` | Gallery items, visibility |
| `7.settings` | `/studio/settings` | Profile, site and notification settings (local only) |

## Adding a module

1. Create `pages/<n>.<name>/<name>.jsx` (default export) and its `sections/`.
2. Add it to `STUDIO_NAV` in `lib/constants.jsx` at the matching position.
3. Add it to `StudioPages.jsx` as `lazy(() => import(...))`.
4. Add the route in `src/routes/StudioRoutes.jsx`.
5. Back it with a service and `useCollection`.

## Still to build from the MOU (3B, 3C)

- **Role-based access:** Super Admin, Content Manager, Finance and Moderator, with per-module permissions.
- **Organiser approvals and campaign approvals queue**, payouts and revenue reports.
- **Pages / programmes / events / team editors:** today only news and gallery are editable.
- **Users and subscribers, enquiries inbox, payment reports, analytics overview.**
