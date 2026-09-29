# 09 — Studio Streaming

**Rule:** a video upload must never be lost to a closed dialog, a page change or an unclear status. The Studio shows what is happening to every byte, from the file picker to "Ready to stream".

This module manages the content behind **stream.theartistry360.com** and the Flutter app (MOU 3D, 3E): films, shorts, class replays, live class schedules, and the video types and categories that organise them. The Artistry360 works in screen film, not theatre, so there are no stage-play types.

It is the second sidebar group, straight after the Overview (`pages/3.streaming/`). It has six sub-pages: **Library**, **Reels**, **Types & Categories**, **Subscriptions**, **Ads** and **Stream Site**.

**The stream site is strictly streaming** (Client decision, 25 Sept 2026): it shows no class timetable or academy features. Recorded classes stay as ordinary titles (type *Class Replay*). Live classes belong to the academy on theartistry360.com, managed in **Website › Live Classes** (`pages/4.website/4.live-classes`, service `services/academy/liveClassesApi.js`). See `08-studio-dashboard.md` for routes.

## Subscriptions, Ads, Stream Site

- **Subscriptions** (`4.subscriptions`): plans with price in UGX, billing interval, benefits (one per line), on-sale and recommended flags. The page also shows subscribers with status (active, past due, cancelled), payment method and renewal date, plus active count, MRR and past-due. Subscribers are read-only because PesaPal payments create them. Plan prices are placeholders until the Client confirms them (MOU 8.1).
- **Ads** (`5.ads`): the free tier only. Web settings are the Google Ad Manager VAST tag for IMA, pre-roll, mid-roll interval and skip delay. App settings are the AdMob app and video-unit IDs, with format checks. There is also a frequency cap. The accounts are the Client's, so revenue goes to them directly (MOU 8.5).
- **Stream Site** (`6.stream-site`) is one document (`services/streaming/streamSiteApi.js`) that the stream site reads:
  - `community`: the WhatsApp **Channel** (`https://whatsapp.com/channel/…`) and **Group** (`https://chat.whatsapp.com/…`) links shown on every film page, with a live preview. A button without a link shows as "Soon" on the site.
  - `hero.featuredIds`: the rotating home hero, in order. It warns when a title has no backdrop.
  - `rows`: the home rows with show/hide, rename and reorder. Add a row for any type or category. Built-in sources are `trending` (ranked by views), `continue`, `new` and `tier:free`.
  - `announcement`: an optional one-line bar with a link. The streaming front ends are separate repos and read the same API.

## Where things live

```
StudioDashboard/
├── pages/3.streaming/                 ← a sidebar group; sub-pages below
│   ├── 1.library/library.jsx          ← header, stats, lazy LibraryPanel + lazy wizard
│   ├── 2.reels/                       ← reels.jsx + sections/ (ReelTile, ReelForm, reelSchema)
│   ├── 3.catalog/  4.subscriptions/  5.ads/  6.stream-site/
│   ├── 7.shared/                      ← useTaxonomy, StatusChip
│   └── (1.library/)sections/
│       ├── StreamingStats.jsx
│       ├── library/                  ← LibraryPanel, LibraryToolbar, libraryColumns, StatusChip
│       ├── upload/                   ← UploadWizard (lazy), FileDropzone, WizardStepper
│       ├── editor/                   ← TitleEditor (lazy)
│       ├── titleForm/                ← titleSchema, DetailsFields, MediaFields, ImageDrop,
│       │                               CreditsFields, AccessFields (shared by wizard + editor)
│       ├── live/                     ← LivePanel, LiveClassForm, liveClassSchema, IngestDetails
│       ├── catalog/                  ← CatalogPanel, TaxonomyList (types + categories)
│       └── useTaxonomy.js            ← useTitleTypes, useCategories, nameOf
├── components/UploadProgress.jsx, UploadDock.jsx
└── lib/uploads/ (UploadsProvider, UploadsContext, useUploads), lib/media.js
services/streaming/  titlesApi, uploadsApi, typesApi, categoriesApi, plansApi, adsApi, streamSiteApi
data/                streamingTitles, liveClasses, streamingTypes, streamingCategories
utils/streaming.js   vocab: tiers, statuses, limits
```

## The title model

| Field | Notes |
|---|---|
| `title`, `type` | `type` is the id of a video type (seeded: Film, Short Film, Class Replay, Documentary, Behind the Scenes) |
| `synopsis` (≤200) / `description` (≤5000) | Card text / title page text |
| `categoryIds[]`, `language`, `ageRating`, `releaseYear` | |
| `poster` (2:3), `backdrop` (16:9), `trailerUrl` | Images are downscaled in the browser before saving |
| `cast[]`, `crew[]` | `{ name, role }`; crew roles suggest Director, Writer, … Instructor |
| `video` | `{ status, assetId, fileName, size, duration, width, height }` |
| `access` | `{ tier: free \| subscription \| ppv, priceUGX }` (PPV ≥ UGX 500) |
| `publishStatus`, `releaseAt` | `draft`, `scheduled`, `published`, `archived` |
| `featured`, `views`, `updatedAt` | |

A title is visible on the streaming site only when `publishStatus` is `published` (or `scheduled` and past `releaseAt`) **and** `video.status` is `ready`. The Studio says so in the Access step.

## The upload pipeline

```
pick file ─▶ validate ─▶ read metadata + 3 stills ─▶ create draft title ─▶ start transfer
                                                                              │
          uploading ⇄ paused ──▶ processing ──▶ ready            (or failed / cancelled)
```

1. **Validate in the browser** (`uploadsApi.validateVideo`): MP4, MOV, WebM or MKV, at most 20 GB, not empty.
2. **Read before sending** (`lib/media.js`):
   - `readVideoMeta` gives duration and resolution.
   - `captureFrames` grabs three stills as poster and backdrop suggestions.
   - Containers the browser cannot decode return zeros, and the provider fills them in later.
3. **Create the draft first** (`titlesApi.createTitle`). The title comes from the file name (`kampala_nights-final.mp4` becomes "Kampala Nights Final"), with the middle still as artwork. The library shows it straight away.
4. **Transfer in `UploadsProvider`**, which sits in the Studio shell, above every module:
   - Closing the wizard, or moving to News, does not stop the upload.
   - The **Upload Dock** (bottom right) lists every transfer with pause, resume and cancel.
   - `beforeunload` warns while any transfer is running.
   - Each status change is written onto the title's `video` block (`setTitleVideo`), so the library and the dock agree.
5. **Processing**: after the last byte, the provider encodes HLS renditions. Status stays `processing` until the webhook (or the mock) reports `ready`.

### The upload wizard (`UploadWizard.jsx`, lazy)

Steps: **Video → Details → Media → Credits → Access**.

- Upload starts at step 1. While it runs, the progress card sits at the top of every later step.
- The progress card shows percent, bytes, speed and time left.
- **Next** validates only that step's fields. **Save title** validates everything.
- **Save draft & close** (or closing the dialog) keeps what was typed as a draft without validating it.
- Stills from the video can be picked as backdrop or poster in one click.

### Editing (`TitleEditor.jsx`, lazy)

The same field groups, as tabs. The video summary sits on top. On a failed save, it jumps to the first tab with an error, and tabs with errors show a red dot.

## Going live with a real provider

`uploadsApi.js` is the only file that changes. Keep its interface:

```js
requestDirectUpload({ fileName, size })   // → { assetId, uploadUrl }
createUpload(file, { onProgress, onSuccess, onError })  // → { start, pause, resume, abort }
waitForProcessing(assetId)                 // → { status: "ready" } (or poll GET /streaming/assets/:id)
```

Real implementation (Cloudflare Stream, Mux or Bunny all support this; the provider is picked in Phase 1, MOU 4.3):

1. `POST /api/v1/streaming/uploads` (admin only). The API asks the provider for a **one-time direct-upload URL** and creates the asset record.
2. The browser uploads **straight to the provider with tus** (`tus-js-client`, 50 MB chunks, resumable via fingerprint). The gigabytes never pass through the Node server or the DigitalOcean droplet.
3. The provider's webhook (`POST /api/v1/streaming/webhooks/<provider>`, signature verified) sets `video.status` to `ready` and stores duration and renditions.
4. Playback on the streaming site uses **signed, expiring HLS URLs**, with no downloads (MOU 3D).

## Live classes

Moved to the academy: Studio › Website › Live Classes, shown on theartistry360.com/classes. See `08-studio-dashboard.md`.

## Video types and categories (the "Types & Categories" tab)

| | Video type | Category |
|---|---|---|
| Means | What a title *is* | What a title is *about* |
| Per title | Exactly one | Any number |
| Seed | Film, Short Film, Class Replay, Documentary, Behind the Scenes | Drama, Comedy, Thriller, Masterclass, Screen Acting |
| Delete | Blocked while any title uses it (the button is disabled, and the service refuses with 409) | Allowed; titles just lose the tag |

Both lists support add, rename (Enter saves, Escape cancels) and delete, show a live title count, and reject duplicate names. Edits refresh the upload wizard, the editor, the library filter and the table at once, because they share the same React Query keys (`useTaxonomy.js`).

## Reels (`pages/3.streaming/2.reels`)

stream.theartistry360.com has a Reels page and a vertical feed (see that repo's `docs/05-pages.md`). A reel is a **scene**: a start and end on one of our titles, with a headline, caption, category and talent. On the stream site, "Watch the film" opens the title at that second. The shape is `Reel` in `store/tanstackStore/services/types.ts`, and the same in both repos.

- **Form** (`sections/ReelForm.jsx`, `reelSchema.js`):
  - Pick the title, then enter the scene's start and end as m:ss. The scene must be 5–60 s and fit within the title.
  - The poster is a frame, never a portrait. An empty poster uses the title's backdrop.
  - Draft or published.
- **Featured:** one reel leads the stream site's /reels page. Featuring one un-features the rest (in the service, so it holds for the API too). Only published reels can be featured.
- **Service:** `services/streaming/reelsApi.ts` over `createCollection("streaming-reels")`; `reelQueries` / `reelsResource` in `queries/admin/streaming.ts`.
- **API to build:** `GET/POST streaming/reels`, `PATCH/DELETE streaming/reels/:id`, emitting `["site","reels"]`. The stream is derived from the title's video asset; the mock stores the demo HLS.

Until the API exists, the stream site reads its own copy of the same seed, so edits here do not reach it yet.

## Posters

A poster is a frame from the film, not a portrait: headshots belong on talent profiles. The title form says so beside the Poster field, and offers stills from the uploaded video as one-click posters. On the stream site, a wall of faces reads like a talent directory and nobody can tell what the film is.

## Limits of the mock

- Transfers are simulated (8–20 MB/s, capped at about 40 s), and nothing is sent anywhere.
- The seed title "The Silent Echo" stays `processing` forever. It demonstrates the state.
- The mock store key is versioned (`a360:store:v4:`). Bump it when seeds change shape, so stale browser copies are dropped.
- Video files are not kept; only their metadata is.
