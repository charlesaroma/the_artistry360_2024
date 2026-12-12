# 08 — Studio Dashboard

The admin for everything on theartistry360.com and the streaming site (MOU 3C). It lives in `src/StudioDashboard/` (directly under `src`, never inside `pages/`), is mounted at `/studio`, and is guarded by the `admin` realm.

## Shell

| File | Role |
|---|---|
| `StudioLayout.jsx` | Wraps everything in `UploadsProvider`; sidebar + header + a scrolling main pane with `Suspense`; `UploadDock` |
| `components/sidebar/StudioSidebar.jsx`, `StudioNavList.jsx` | Desktop rail and mobile drawer, driven by `STUDIO_NAV` |
| `pages/8.notifications/notifications.jsx` | **Notifications** (sidebar, above Settings, with the unread count): the bell's list as a page, grouped Today / Yesterday / Earlier, filters (All, Unread, by kind), Mark all as read, one-tap Mark read. Same data as the bell (`useInbox`); the server has no delete or archive, so it only reads and marks read. The bell has a "See all notifications" link to it |
| `components/header/StudioHeader.jsx` | "View site", `NotificationsMenu`, `ProfileMenu` (shows the signed-in admin user; logs out for real) |
| `components/StudioTable.jsx` | TanStack table: sorting (header buttons, `aria-sort`), optional search (`search={{ placeholder, text: (row) => [...] }}`), shared pager. `resetKey` = the page's own filters (a change goes back to page 1); `noun` names the rows; `emptyText`. Rows keyed by `id`, colour-only transitions |
| `components/TablePager.jsx` + `lib/usePaging.js` | Every table's footer, hand-built ones too (Talent, Bookings): "Showing 11–20 of 57", rows per page 10/25/50/100 (remembered in this browser, `a360:studio:rows-per-page`), previous/next. A list that fits on one page shows its count only |
| `components/header/StudioBreadcrumb.jsx` + `lib/navLookup.js` | The header says where you are (Voting › Campaigns), from `STUDIO_NAV`. The brand is named once, by the sidebar logo ("Studio" tag); pages have no eyebrow. Profile menu = account + the only Log out |
| `components/UploadProgress.jsx`, `UploadDock.jsx` | See `09-streaming.md` |
| `lib/constants.jsx` | `STUDIO_NAV` (sidebar order = folder numbers), notifications seed |
| `lib/useClickOutside.js` | Menus close on outside click or Escape |
| `lib/media.js` | Browser-side video metadata, frame capture, image downscale |
| `lib/uploads/` | `UploadsProvider`, `UploadsContext`, `useUploads` |
| `StudioPages.jsx` | Lazy barrel for the shell and every module |

## Navigation: grouped, numbered

The sidebar is grouped so Streaming never crowds everything else. `STUDIO_NAV` in `lib/constants.jsx` is the source of truth.

- A **group** is a numbered folder (`3.streaming`); the modules inside it are not numbered (`library`, `catalog` …), in sidebar order as listed here.
- A group without a label renders as a single link.
- The group holding the current page opens itself. Anyone can open or close any group by hand.

| Folder | Sidebar | Route | What it manages |
|---|---|---|---|
| `1.auth` | (no sidebar item) | `/studio/login` | Admin door, outside the guard; own `schemas.js` so 2FA can land here alone |
| `2.overview` | Overview | `/studio` | Analytics overview: revenue by source, members, needs-attention queue, streaming, live-class and voting snapshots, enquiries, most booked talent (from booking requests; declined ones don't count), activity |
| `3.streaming/library` | Streaming › Library | `/studio/streaming` | Titles, uploads (wizard + dock), editor. **Credits** (`titleForm/CreditsFields.jsx`): each name box suggests people from Cast & Crew plus anyone credited on another title; picking a crew member fills in their usual role; a name not on the list offers "Save … to Cast & Crew"; **Copy cast / crew from…** adds another title's people (skipping anyone already there). Credits stay `{ name, role }` copies on the title |
| `3.streaming/people` | Streaming › Cast & Crew | `/studio/streaming/people` | The saved cast & crew list (`Person { name, kind: cast \| crew \| both, roles[] }`): search, Everyone / Cast / Crew tabs, how many titles credit each person, add, edit, remove (titles keep their credits), **Add many** (paste "Name, Role" per line; repeats and names already listed are skipped). Behind `VITE_STREAMING_PEOPLE` (on in demo mode): while off the menu item is hidden, nothing calls `streaming/people`, and the credits picker suggests names from other titles only |
| `3.streaming/catalog` | Streaming › Types & Categories | `/studio/streaming/catalog` | Video types and categories |
| `3.streaming/subscriptions` | Streaming › Subscriptions | `/studio/streaming/subscriptions` | Plans (price, interval, benefits, on sale, recommended), subscribers, MRR |
| `3.streaming/ads` | Streaming › Ads | `/studio/streaming/ads` | Free-tier ads: Google Ad Manager (IMA) tag, pre/mid-roll, skip, frequency cap; AdMob IDs |
| `3.streaming/stream-site` | Streaming › Stream Site | `/studio/streaming/site` | WhatsApp Channel + Group block, home hero, home rows, announcement bar |
| `3.streaming/transactions` | Streaming › Transactions | `/studio/streaming/transactions` | Streaming money only, kept apart from voting: new subscriptions, renewals and pay-per-view, web (PesaPal) and app (App Store / Google Play). Totals (received, subscriptions, pay-per-view, pending), status tabs (`?status=`), search, type and channel filters, CSV |
| `3.streaming/shared` | (not a page) | | `useTaxonomy`, `StatusChip` shared by the group |
| `4.website/talent` | Website › Talent | `/studio/talent` | **The one talent list** (drives the public roster). Add/edit form: first name (public), surname (private), main discipline (grouped film dropdown), other disciplines, skills (list or custom), experience, base, languages, availability, bio, photos (upload or https; profile photo, header photo, and **More photos (poses)**: up to 8 extra photos, several at once, reorder with the arrows, shown in the profile's scrolling strip; behind `VITE_TALENT_PHOTOS`, on in demo mode), private phone/email, show-on-website. Table: filters (discipline, availability, visibility), publish switch, public page link, delete, CSV. Monologues panel. Options live in `utils/talent.js` |
| `4.website/bookings` | Website › Bookings | `/studio/bookings` | Guest booking requests, each with a reference (BK-1004). Status tabs, search (also by reference). Detail view in work order: guest + Email / WhatsApp / Call with a pre-filled reply (a reply on a New request marks it Contacted and is logged); project; each requested talent with full name, contacts, availability, "off the website" flag, their own outcome (pending / confirmed / unavailable / declined) and a link to `/studio/talent?open=T-001`; history (received, replies, status and outcome changes, who did it) and staff notes. Export PDF is per guest ("Export guest's requests": their requests only, matched by email or phone) or of the selected rows; there is no whole-list export. Print sheet → Save as PDF; no library, data stays in the browser |
| `4.website/news` | Website › News & Events | `/studio/news` | Articles. Categories come from the `newsCategories` option list: added from the article form's Category field ("+ Add"); the page's filter tabs read the same list |
| `4.website/gallery` | Website › Gallery | `/studio/gallery` | Gallery items, visibility. Photo via `PhotoField`: upload from the device (downscaled to 1600 px in the browser) or paste a link; a photo is required. **Upload many** (`sections/GalleryBulkUpload.jsx`): drop or choose up to 30 photos, one category and visibility for the batch, titles from the file names (editable), then saved one by one with the existing `POST gallery` ("Uploading 3 of 12", one toast; a failed photo stays in the box to try again). No server change |
| `4.website/class-years` | Website › Class Photos | `/studio/class-years` | The "Class Year Photos" on `/classes`: one photo per class (year, link text, photo via `PhotoField`, show or hide). Oldest class first on the site; a year can only be added once; the section is hidden when none are visible. Mock only until the API has `content/class-years`. |
| `4.website/tickets` | Website › Tickets | `/studio/tickets`, `/studio/tickets/:id/sales`, `/studio/tickets/check-in` | Post a ticket (image via `PhotoField`, what it is for, date, venue, types with price, seats, a perk and an optional sales window for early-bird pricing, one-tap presets General / VIP / Early bird / Student / Group / Free, up to 8 checkout questions (typed or chosen from a list), kind of event, organiser, order limit, the event's own terms, status Draft / On sale / Closed; the form is five numbered sections with a fixed save bar); each card shows sold / seats and revenue, **Copy link** (the public page's address, which the title form's ticket picker also fills), Sales, edit, delete (blocked once sold: close it). **Sales:** `DataTable` of tickets with search, totals, sales by type, CSV export (with checkout answers), **Issue free tickets** (complimentary, with a reason) and **Void**. **Check-in:** pick the event; scan a QR code (BarcodeDetector where the browser has it, the `jsqr` decoder elsewhere, so iPhones work) or type the code; Valid / Already used / Wrong event / Not valid with a buzz and beep, last scans, and **offline mode** (download the guest list, scan without signal, check-ins sync when the connection returns; list kept in `localStorage` by `StudioDashboard/lib/doorList.js`); open to every role. Roles: Content Manager and Super Admin post; Content Manager, Finance and Super Admin see sales. Mock only until the API has `tickets/*` (`docs/20`). |
| `4.website/live-classes` | Website › Live Classes | `/studio/live-classes` | Academy timetable shown on theartistry360.com/classes; OBS ingest |
| `5.voting/overview` | Voting › Overview | `/studio/voting` | Totals across every campaign (votes, revenue, live, contestants), live campaigns, what needs attention |
| `5.voting/campaigns` | Voting › Campaigns | `/studio/voting/campaigns` | Table by status (All · Live · Upcoming · Drafts · Ended), new/edit form, campaign panel (figures, publish, end early, contestants). Deep links: `?status=`, `?open=<id>`, `&edit=1`, `?new=1` |
| `5.voting/requests` | Voting › Requests | `/studio/voting/requests` | Organiser requests from /voting/organizer-signup. Approve creates a linked draft and opens it |
| `5.voting/revenue` | Voting › Revenue | `/studio/voting/revenue` | Revenue per campaign (paid votes, VIP, carried over) with totals |
| `5.voting/transactions` | Voting › Transactions | `/studio/voting/transactions` | Every vote and VIP payment: totals (received, votes bought, pending, failed), status tabs, campaign/type/search filters, CSV export. Deep links: `?status=`, `?campaign=<id>` |
| `5.voting/shared` | (not a page) | | `CampaignStatus`, `campaignFields` shared by the group |
| `6.settings` | Settings | `/studio/settings` | Profile, site, notifications (local only) |

Sidebar badges: an item's `badge` (lib/constants.jsx) names a count from `useNavBadges()` (queries/admin/badges.ts): unread enquiries (Overview), new bookings, pending organiser requests, pending payments. Each reads the cached list its page uses, so acting on an item updates the badge at once. A collapsed group shows its total.

Adding options without leaving a form: a dropdown built with `components/CreatableSelect.jsx` ends with "+ Add a new …", a chip list ends with `components/AddChip.jsx` ("+ New …"), and `MultiSelect` takes `onCreate`. The new value is saved to its list and selected at once.
- Collections (types, categories, content warnings) are created through their resources and appear in Types & Categories.
- Editable lists (`data/optionLists.js` → `services/studio/optionsApi.ts`, `useOptionLists` / `useAddOption`): languages, talent locations, disciplines (added ones join the "Other" group), news, gallery and voting categories. A value that exists in another letter case is reused, not duplicated.
- Fixed on purpose: age ratings, access tiers, availability, experience, publish states.

The upload wizard names a draft after its file, except machine-made names (camera UUIDs, `IMG_…`, `VID_…`, `PXL_…`, date stamps): those start as "Untitled video" with an empty Title field to fill in.

Shared building blocks:

- `components/PageHeader.jsx`: eyebrow, title, one line of purpose, action.
- `components/Panel.jsx`: the one card shape.
- `useCollection(resource)` for lists and `useDocument(resource)` for single settings documents, from `@/store/tanstackStore/queries/admin` (`03-data-layer.md`).
- Sidebar links prefetch their module's queries on hover or focus (`prefetchStudioPath`).

## Adding a module

1. Create `pages/<n>.<name>/<name>.jsx`, or `pages/<group>/<n>.<name>/` inside a group (default export), and its `sections/`.
2. Add it to `STUDIO_NAV` in `lib/constants.jsx` at the matching position (inside the right group).
3. Add it to `StudioPages.jsx` as `lazy(() => import(...))`.
4. Add the route in `src/routes/StudioRoutes.jsx`.
5. Back it with a service and `useCollection`.

## Still to build from the MOU (3B, 3C)

- **Role-based access:** Super Admin, Content Manager, Finance and Moderator, with per-module permissions.
- **Organiser approvals and campaign approvals queue**, payouts and revenue reports.
- **Pages / programmes / events / team editors:** today only news and gallery are editable.
- **Users and subscribers, enquiries inbox, payment reports, analytics overview.**

## Photo uploads: formats

Every photo picker (`PhotoField`, `PhotosField`, `ImageDrop`, gallery **Upload many**, contestants **Add many**) takes JPG, PNG, WebP and iPhone **HEIC/HEIF** (`IMAGE_ACCEPT`, `isAcceptedImage` in `src/utils/image.js`). Each photo is downscaled and saved as a JPEG in the browser (`imageToDataUrl`), so the server never receives HEIC. Safari (Mac, iPhone, iPad) reads HEIC and converts it; Chrome, Edge and Firefox can't, and say so: "upload it from Safari, or save it as a JPG (iPhone: Settings › Camera › Formats › Most Compatible)". To convert HEIC in every browser, add a converter such as `heic-to` (LGPL-3.0, loaded only when a HEIC is picked) inside `imageToDataUrl`.
