# 12 — Backend Integration

**Rule:** move one service at a time from `mockApi` to `http`, and add its path to `api/routes.js` in the same commit. Components never change.

The backend is a separate repo, built by **Joshua** (MERN per MOU 4.1: Node + Express + MongoDB). It's deployed on DigitalOcean (MOU 4.3) at `api.theartistry360.com`. Structure it like `belioras-backend`: a modular monolith with `src/modules/<domain>/<domain>.{routes,controller,service,repository}.js`. Module names match `API_NAMESPACES`. The design is in `17-api-server.md`.

**This file is the one endpoint list for every client:** this site and the Studio (next section), and the stream site and the mobile app (the section after). When a path changes, change it here first, then in the client docs that point here: the stream site's `docs/06-backend-integration.md` and the app's `docs/04-backend-readiness.md`.

## Contract

- **Base:** `/api/v1`. `https://api.theartistry360.com` in a build (`.env.production`); relative through the Vite dev proxy to `:5000` in `npm run dev` (`.env.development`).
- **Success:** `{ data }`, or `{ data, meta }` for paged lists.
- **Empty lists:** a list endpoint answers `{ data: [] }` when there is nothing, never `{ data: null }` or a 204. The site reads either as empty (it no longer crashes), but `[]` is the contract.
- **Failure:** `{ error: { code, message, details?, requestId } }`. `details.fieldErrors` is keyed by field so forms can show them (`ApiError.fieldErrors`).
- **Auth:**
  - Short-lived bearer access token per realm.
  - httpOnly, SameSite=strict refresh cookie scoped per realm.
  - The admin realm gets 2FA and rate limiting on `/auth/studio/login`.
  - Tokens move from sessionStorage to memory, as in belioras `src/api/tokens.js` (here `src/store/tanstackStore/services/api/tokens.ts`).

## Endpoints: this site and the Studio

| Service function | Method + path |
|---|---|
| `auth.studioLogin` | `POST auth/studio/login` `{ email, password }` → `{ accessToken, expiresIn, admin{ id, name, email, role } }` and the `a360_rt_staff` cookie (**live**) |
| `auth.currentUser("admin")` / `logout("admin")` | `POST auth/studio/refresh` (cookie → `{ accessToken, expiresIn, admin }`), `GET auth/studio/me`, `POST auth/studio/logout` (204) (**live**). The Studio's cookie is scoped to `/api/v1/auth/studio`, so its session calls live there too |
| `studio.settings` (My account) | `PATCH auth/studio/me` `{ name?, email?, currentPassword? }` (a new email needs the password; 403 wrong, 409 taken), `POST auth/studio/password` `{ currentPassword, newPassword }` → `{ signedOutDevices }` (12+ characters; every other session ends), `GET auth/studio/sessions` → `[{ id, device, signedInAt, lastSeenAt, current }]`, `DELETE auth/studio/sessions/:sessionId`, `POST auth/studio/sessions/revoke-others` (**live**) |
| `studio.settings` (emails) | `GET/PUT auth/studio/notifications` `{ events: string[] }` → `{ mailConfigured, events: [{ key, label, on }] }`. Keys: `enquiry`, `booking`, `organiser-request`, `payout-request` (Finance and Super Admin only). Until someone chooses, their role's usual ones are on (**live**) |
| `studio.settings` (Team, Super Admin only) | `GET studio/team`, `POST studio/team` `{ name, email, role }` → `{ member, link, emailed }`, `PATCH studio/team/:id` `{ role?, status?: active \| suspended }`, `POST studio/team/:id/link` (a new set-password link), `DELETE studio/team/:id` (an unused invite only). Nobody changes their own role or access, and one active Super Admin always remains. The link opens `/studio/invite/:token`: `GET`/`POST auth/studio/invite/:token` `{ name?, password }` signs in like a login. Single use, 7 days, rate limited (**live**) |
| voter sign-in (vote window: Google or Apple) | `POST auth/google` `{ idToken }` or `POST auth/apple` `{ idToken, name? }` → `{ accessToken, expiresIn, member{ id, name, email, avatar, provider, role } }` and the `a360_rt_member` cookie. The server checks the ID token's signature, issuer, expiry and audience (our client ids: `GOOGLE_WEB_CLIENT_ID`, `APPLE_SERVICES_ID`…). The page gets the token from Google's own button (Google Identity Services) or Apple's popup, each shown only when `VITE_GOOGLE_CLIENT_ID` / `VITE_APPLE_SERVICES_ID` is set. A verified email already on an account links to it. `503 provider_not_configured` until the server has the id (**live**) |
| `auth.currentUser("member")` / `logout("member")` | `POST auth/refresh` (cookie → same answer as sign-in), `GET auth/me`, `POST auth/logout` (204) (**live**) |
| `content.getClasses` | `GET content/programmes` |
| `content.listEvents` | `GET content/events`: published news and events, newest first (**live**). **To build (optional field):** each item may carry `ticketEventId` (see `20-ticketing-backend-handoff.md` §12) |
| `content.getEvent` | `GET content/events/:id` (published only; a 404 shows the page's "not found"; also read by the SEO edge function, `18-seo.md`) (**live**). **To build:** same optional `ticketEventId` (§12 of doc 20) |
| `news.*` | `GET/POST content/news`, `PATCH/DELETE content/news/:id` (any Studio role reads, drafts included; Content Manager edits; `endDate` on or after `date`) (**live**). **To build:** accept and return an optional nullable `ticketEventId` (the ticket sold for an Event article); the Studio sends it only when built with `VITE_EVENT_TICKET_LINK=true`. Details and rules: `20-ticketing-backend-handoff.md` §12 |
| `gallery.getGallery` / Studio CRUD | `GET gallery` (visible photos: `{ alumniImages, talentImages, categories }`), `GET gallery/photos` (Studio: all, hidden too), `POST gallery`, `PATCH/DELETE gallery/:id` (Content Manager). Images are https links or image data URLs until `media` uploads land (**live**) |
| `classYears.*` (Studio CRUD; `/classes` reads the visible ones) | **Live.** Public: `GET content/class-years` → visible `[{ id, year, linkText, image }]`, oldest first. Studio: `GET content/studio/class-years` (all, with `status`, newest first), `POST content/class-years`, `PATCH /:id`, `DELETE /:id` `{ year (4 digits, unique: else 409), linkText, image, status: "Visible" \| "Hidden" }`. Content Manager role. |
| `tickets.*` (public pages and Studio) | **To build; full handoff in `20-ticketing-backend-handoff.md`.** **New, optional (§13): restricted ticket types** (`restricted`, `accessCodes`, public `locked`, `POST tickets/events/:id/unlock`, `accessCode` on each order item), behind `VITE_TICKET_ACCESS_CODES`. **Also new (§14):** optional `endsAt` on a ticket event (behind `VITE_TICKET_ENDS_AT`), and a no-limit ticket type saved as `seats: 100000` (nothing new is sent). Public: `GET tickets/events` (on sale), `GET tickets/events/:id`. Studio: `GET/POST tickets/events`, `PATCH/DELETE tickets/events/:id` (`409 has_sales`), `GET tickets/events/:id/sales`, `POST tickets/check-in { code }` → `valid \| used \| invalid` (every role). Buying: `POST payments/orders { kind: "ticket", eventId, items[{ ticketTypeId, qty }], buyer{ name, email, phone } }` (no sign-in): server prices, holds seats atomically (`409 sold_out`), codes `TKT-XXXXXXXX` issued only when PesaPal confirms and emailed; `GET payments/orders/:reference` then returns `tickets[{ code, typeId, typeName }]`. Also `POST tickets/events/:id/issue` (free tickets), `PATCH tickets/sales/:code` (void), `GET tickets/events/:id/guest-list` and `POST tickets/check-in/sync` (offline door), free orders, sales windows and checkout questions. Runs on mocks today (`services/tickets/ticketsApi.ts`). |
| `profiles.listProfiles` / `getProfile` | `GET talent/profiles?page=&pageSize=` → `{ items, page, pageCount, total }`, `GET talent/profiles/:slug` (published only, allowlisted fields) (**live**) |
| `bookings.requestBooking` | `POST talent/bookings` (public; rate limit per IP, re-validate every field, reject unknown talent IDs, drop honeypot hits: a filled `website` looks received and saves nothing) (**live**) |
| `bookings.list/update/delete/setStatus` | `GET talent/bookings`, `PATCH talent/bookings/:id`, `PATCH talent/bookings` (bulk status), `DELETE talent/bookings` (bulk) (any Studio role reads; Content Manager acts; guest contact details) (**live**) |
| `bookings.addBookingNote` | `POST talent/bookings/:id/notes` (admin only). The server assigns `reference` (BK-####, never reused) on create and returns `{ id, reference, status, talentIds, name, email, phone }` to the guest. `PATCH` takes `status`, `talentOutcomes` (merged per talent) and `via` (email / WhatsApp / phone); the server appends `activity` entries itself, with `by` from the session (the staff member's name), never from the body (**live**) |
| `monologues.listMonologues` | `GET talent/:talentId/monologues` (public; a published talent's only) (**live**) |
| `monologues.*` (Studio) | `GET/POST talent/monologues`, `PATCH/DELETE talent/monologues/:id` (admin; YouTube links must carry a valid video ID; uploads go to the video provider, store its https playback URL; a PATCH with a new `url` sends its `source` too) (**live**) |
| `talent.*` (Studio; one list for Studio and site) | `GET/POST talent`, `PATCH/DELETE talent/:id` (admin only; carries surname, phone, email). The server assigns `talentId` (T-NNN, never reused); `GET talent/profiles` returns published talent through the allowlist only. A talent is addressed by its slug (`t-001`), the same as its profile URL; `primaryRole` must be on the disciplines list; publishing needs a bio of 40+ characters, checked against the stored bio. Deleting a talent deletes their monologues (**live**) |
| `talent.*` `photos` (extra profile photos) | Add `photos: string[]` to talent: at most 8, each an https link or an image data URL stored like `profileImg` (uploaded to Spaces, the link kept); order is the order shown. Accept it on `POST talent` / `PATCH talent/:id` (`422` past 8 or for anything else); return it in Studio `GET talent` and, through the allowlist, in `GET talent/profiles` and `GET talent/profiles/:slug` (`[]` when none). **Built, not deployed** (talent writes also take bodies up to 12 MB, so one save can carry many photos). The Studio neither shows nor sends it until `VITE_TALENT_PHOTOS=true` |
| `options.getOptionLists` / `addOption` (Studio) | `GET studio/options` → `{ languages, bases, disciplineGroups, newsCategories, galleryCategories, votingCategories }`; `POST studio/options/:list` `{ value }` → `{ value }` (the existing spelling if it's already there, any letter case; `list` is one of those or `disciplines`, added to the "Other" group). Any Studio role reads; Content Manager adds (**live**) |
| `campaigns.listCampaigns` / `getCampaign` | `GET voting/campaigns`, `GET voting/campaigns/:id` → `{ campaign, participants }`, leaderboard order. Published only; a draft is a 404. No revenue, request or take-down fields (**live**) |
| `studioCampaigns.*` (Studio) | `GET voting/studio/campaigns`, `GET voting/studio/stats`, `POST voting/studio/campaigns` (always a draft), `PATCH voting/studio/campaigns/:id` (publishing needs dates and 2+ contestants: `409 too_few_contestants`; optional `startTime` / `endTime` `"HH:MM"` Kampala, empty or null for 00:00 and 23:59:59, and the close must come after the opening; prices and VIP votes may change at any time, reaching only new purchases, and each change goes in the audit log), `POST …/:id/close` `{ closed }`, `POST …/:id/take-down` `{ reason }`, `POST …/:id/restore`, `DELETE …/:id` (only with no platform votes). Contestants: `GET/POST voting/studio/campaigns/:id/contestants` (the Studio's **Add many** sends one `POST` per contestant, one after another in list order so the numbers follow that order; a failure stops the run and the Studio tells the admin how many went in. No bulk endpoint is needed, but a `{ rows }` one like the organiser's would be welcome later), `PATCH/DELETE voting/studio/contestants/:id` (`409 number_taken`; one with votes can't be deleted). Any Studio role reads; Content Manager edits; take down, restore and delete are Super Admin's (**live**) |
| `voteAudit.getVoteSummary` / `listVotes` (Studio) | `GET voting/studio/campaigns/:id/votes/summary` → `{ totals{ imported, free, vipDaily, bought, vipInstant, total }, contestants[{ …same, counter, matches, difference }], check{ matches, mismatched }, people, records }`, added up from the vote records and checked against each contestant's total. `GET voting/studio/campaigns/:id/votes?type=&participantId=&before=&limit=` → every free vote and completed or reversed order, newest first; `meta{ next, identities }`. Any Studio role; the voter's name and email only for Super Admin and Moderator (others get `voterRef`). Paid votes carry the PesaPal reference and transaction id, never payment details; the buyer's account only if they were signed in (**live**) |
| `campaigns.castFreeVote` | `POST voting/campaigns/:id/votes` `{ participantId }` with the voter's member token and `X-Device-Id` (a random id the browser keeps; `400 device_required` without it) → `201 { participantId, added, isVip, nextFreeVoteAt }`. A day is a calendar day in Kampala (midnight to midnight, EAT, UTC+3): one per voter per campaign per day (`429 free_vote_used`, `details.nextAt` = the next midnight); one per device per campaign per day whoever is signed in (`429 device_limit`); at most 50 per network (hashed IP) per campaign per day (`429 network_limit`). VIP daily votes stay every 24 hours from payment. Only keyed hashes of the IP and device id are stored (**live**) |
| `campaigns.getMyVote` | `GET voting/campaigns/:id/me` → `{ nextFreeVoteAt: string \| null, isVip, dailyVotes }` plus `ticketCode` when they hold a VIP pass, for the signed-in voter (**live**) |
| `campaigns.buyVotes` | `POST payments/orders` `{ kind: "votes", campaignId, participantId, votes }` (no sign-in; 1–10,000; rate limited per IP) → `{ reference, redirectUrl }`, and the vote window shows `redirectUrl` (PesaPal's iframe page) inside itself, full screen on a phone, with "Open in a new tab" as the way out (`PesapalStep.jsx`). While it's open, the window checks `GET payments/orders/:reference` every 3 s for up to 10 minutes. Price = votes × the campaign's `votePriceUGX`, worked out on the server (an amount from the page is ignored). PesaPal sends the payer to `/payment/return/:campaignId?OrderTrackingId=…&OrderMerchantReference=…` (`payment-return.jsx`): inside the window it tells the window (postMessage, same origin) to check at once; in a full tab it goes on to `/voting/:id?…`, where the page polls `GET payments/orders/:reference` → `{ reference, status, kind, votes, amountUGX, campaignId, participantId }`, which asks PesaPal while pending. Votes are added only when PesaPal reports the order completed (through `GET/POST payments/pesapal/ipn` or that check), once, for the full amount in UGX; a reversed payment takes its votes back; an unpaid checkout closes after 24 h (**live**) |
| `campaigns.becomeVipVoter` | `POST payments/orders` `{ kind: "vip", campaignId, participantId }` with the voter's member token (`401` signed out; `409 already_vip`) → `{ reference, redirectUrl }`, then PesaPal and the same return check as bought votes. Price = the campaign's `vipPriceUGX`. When PesaPal confirms: the voter gets a VIP pass for the campaign (ticket code `VIP-XXXXXXXX`, read from `voting/campaigns/:id/me`), the contestant gets `vipDailyVotes` at once, and that counts as today's free vote; each later free vote counts `vipDailyVotes`. A reversed payment revokes the pass and takes back the instant votes; votes already cast with the pass stay (**live**) |
| `campaigns.payRegistration`, contestant `auditionUrl`, campaign `registrationFeeUGX` | `POST payments/orders` `{ kind: "registration", campaignId, participantId }` (no sign-in) → `{ reference, redirectUrl }`, then PesaPal and the same return check as bought votes. Price = the campaign's `registrationFeeUGX`; `409 already_paid`, `409 no_fee`. On completion the contestant's audition video opens for everyone; until then `GET voting/campaigns/:id` gives `audition: { locked: true }` with no video id. Full handoff in `21-registration-fee-backend-handoff.md`; on in production with `VITE_VOTING_REGISTRATION=true` (**live**) |
| `organisers.requestCampaign` | `POST organisers/requests` (public, no account, rate limited per IP) → `{ id, status: "pending" }`; emails the team (email: not yet) (**live**) |
| `organisers.listOrganiserRequests` / `updateOrganiserRequest` (Studio) | `GET organisers/requests`, `PATCH organisers/requests/:id` `{ status: "approved" \| "declined" \| "pending", campaignId? }` (any Studio role reads; Super Admin decides; emails the organiser on approve or decline: not yet) (**live**) |
| `studioOrganizers.*` (Studio) | `GET voting/studio/organizers`; `POST voting/studio/organizers/approve` `{ requestId, campaign }` → `{ organizer, campaign, inviteToken \| null }` (makes or finds the account by email, a draft campaign they own, marks the request approved; an invite unless they already have a password); `POST …/organizers/:id/invite` → `{ organizer, inviteToken }` (also a password reset; the old link stops working); `POST …/:id/access` `{ enabled }` (off signs them out at once); `POST …/:id/share` `{ sharePercent }` (0–100). Super Admin only. Only an invite's hash is stored: the link is shown once, in the invite panel (**live**) |
| payouts (Studio) | `GET voting/studio/payouts` (open first), `POST voting/studio/payouts/:id/paid` `{ reference }` (409 if already paid). Finance or Super Admin (**live**) |
| organiser sign-in (`organizer` realm) | `POST auth/organizer/login`, `POST auth/organizer/refresh`, `POST auth/organizer/logout`, `GET auth/organizer/me`; `GET auth/organizer/invite/:token` → `{ orgName, contactName, email }` (410 `INVITE_INVALID` when used or expired), `POST auth/organizer/invite/:token` `{ contactName, password }` (8+ characters; signs in). Same shape as the Studio's: `{ accessToken, expiresIn, organizer }` and the `a360_rt_organizer` cookie (`Path=/api/v1/auth/organizer`) (**live**) |
| organiser dashboard (`/organizer`) | `GET organizer/campaigns`, `GET/PATCH organizer/campaigns/:id` (content only: title, description, category, banner, logo, prize, rules, dates; `409 dates_locked` once live), `POST …/:id/publish` `{ published }` (`409 taken_down`, `live_locked`, `no_banner`, `missing_photos`, `too_few_contestants`), `GET …/:id/results`; contestants: `GET/POST organizer/campaigns/:id/contestants` (`{ rows }`, up to 200, all or none), `PATCH/DELETE organizer/contestants/:id`, `POST organizer/contestants/:id/move` `{ step: -1 \| 1 }`; `GET organizer/payments`; `GET/POST organizer/payouts` (the amount is worked out on the server); `GET/PATCH organizer/me` (contact name, phone, logo), `POST organizer/me/password` (signs out other sessions). Someone else's campaign is a 404 (**live**) |
| `contact.sendMessage` | `POST enquiries` (live; `GET enquiries` and `PATCH enquiries/:id` `{ read }` for the Studio, any role reads, a Content Manager marks read). `POST enquiries/:id/replies` `{ message }` (Content Manager) emails the reply from the team's address with the enquiry quoted, BCCs the team's mailbox, keeps it on the enquiry as `replies: [{ message, byName, sentAt }]` and marks it read → the enquiry; 503 if email isn't set up, 502 if the send fails (nothing saved) |
| `studio.getOverview` | `GET studio/overview` (live): `{ revenue, members, queues: { payoutsDue }, recentActivity }`. Revenue is completed payments by month (Kampala time) and source, and is `null` for roles other than Super Admin and Finance, who also get no payments in the feed. The feed is the last 30 days, newest 8, each `{ id, action, detail, tone, at }`. Streaming, voting, enquiries and the approval queues are computed from their own services |
| Charges on payments | **Called "Service & payment fee" on every screen (`FEE_LABEL` in `utils/charges.js`); the server's receipts and emails should use the same words.** Every order adds charges on top of its price: system maintenance (5%) and PesaPal's fee (3.5% of the total), total = ⌈(price + maintenance) ÷ (1 − 3.5%)⌉. `GET payments/charges` → `{ pesapalPercent, maintenancePercent }` (public) for checkouts to show it (`utils/charges.js`, same sum). Orders, receipts and the Transactions lists carry `amountUGX` (the price, which revenue counts), `chargesUGX` and `totalUGX` (**live**) |
| `maintenance` (Finance, Super Admin) | `GET payments/maintenance` → `{ rates, balanceUGX, shares, due, earned, paidOutUGX, months, payouts }`, `GET payments/maintenance/earnings`, `POST payments/maintenance/payouts` `{ amountUGX, method, reference, note?, paidAt? }` (no more than the balance; no account numbers), `PUT payments/maintenance/rates` `{ pesapalPercent, maintenancePercent, payoutThresholdUGX }` (Super Admin). PesaPal can't pay out, so payouts are sent by hand and recorded. The Overview's `queues.maintenanceDue` and a `maintenance-due` staff email say when the balance reaches the threshold (**live**) |
| `streaming.titles*` (Studio) | `GET streaming/studio/titles`, `GET …/studio/titles/:id` (any Studio role; every title, drafts too), `POST streaming/titles` (always a draft with no video; `format: "series"` starts with an empty Season 1), `PATCH/DELETE streaming/titles/:id` (Content Manager; the type and categories must be on their lists, unknown content warnings are dropped, only `ppv` keeps a price (UGX 500+), `scheduled` needs a future `releaseAt`, `published` without one is out now; `video`, `trailer`, `views` and `format` are never set here; deleting takes it out of the stream site's hero). `DELETE …/:id/video`, `PATCH …/:id/trailer` `{ autoplay }`, `DELETE …/:id/trailer`. Series: `POST …/:id/seasons`, `PATCH/DELETE …/:id/seasons/:n` (only an empty season goes: `409 season_not_empty`), `POST …/:id/seasons/:n/episodes` → `{ title, episodeId }`, `PATCH/DELETE …/:id/episodes/:episodeId`, `DELETE …/episodes/:episodeId/video` (a taken episode number is a `409`). Each series write answers with the whole title (**live**) |
| `streaming.requestDirectUpload` / `createUpload` | Straight to DigitalOcean Spaces in parts (Content Manager): `POST streaming/uploads` `{ titleId, episodeId?, kind: video\|trailer, fileName, size, contentType }` → `{ assetId, partSize, partCount }` (the slot shows `uploading`, and the video it held is deleted); `POST …/uploads/:assetId/parts` `{ partNumbers }` (up to 20) → `[{ partNumber, url }]`, links the browser PUTs each part to, valid for an hour; `POST …/:assetId/complete` (checks every part with Spaces, `409 parts_missing` otherwise; the slot shows `processing` and the encode is queued); `POST …/:assetId/abort` `{ failed?, error? }` (cancel empties the slot, a failure marks it failed). The API sets each step on the title itself (**live**) |
| `streaming.waitForProcessing` | `GET streaming/uploads/:assetId` → `{ status, progress, error }`, polled every 5 s. ffmpeg makes HLS in up to four sizes (1080p to 360p, never above the source) and a thumbnail; films and episodes are locked with AES-128, trailers aren't. Ready sets the slot's `duration`, `width`, `height`, `thumbnail` (and a trailer's public `playbackUrl`); a file that isn't a video fails at once with a reason (**live**) |
| `streaming.previewPlayback` | `POST streaming/studio/playback` `{ titleId, episodeId? }` (any Studio role): the same link as viewers get, for drafts and unreleased episodes too (**live**) |
| `academy.liveClasses*` / `getIngest` / `getTimetable` / `getClassPlayback` | `GET academy/timetable` (public) → `{ upcoming[], replays[] }`: classes not yet over or live now, soonest first, then free recordings from the last 30 days; each with `watch: "live" \| "replay" \| null`. `GET academy/live-classes` (Studio: all, plus `streamReady`, `hasReplay`, `wentLiveAt`, `endedAt`), `POST academy/live-classes`, `PATCH/DELETE …/:id` (Content Manager; price only for `ppv`; changing `recordReplay` or who may watch makes a new stream and key; deleting removes the stream at the provider). `GET …/:id/ingest` (Content Manager, not cached) → `{ server, streamKey }`: the class's stream is made at the provider the first time, and the key is fetched from it each time, never stored (`503 video_provider_not_configured` without the provider's keys). `GET …/:id/watch` (public, not cached) → `{ kind, url }` (HLS): free classes only for now (`403 members_only`), while live or once recorded (`409 not_live`); members-only and pay-per-view classes get expiring signed links once a signing key is set. `POST academy/webhooks/:provider` (the provider's, checked by signature; `401` otherwise) marks a class live, ended, and stores its recording. Provider: Mux or Cloudflare Stream (`server/src/services/video`, `VIDEO_PROVIDER`); another is one more module with the same exports (**live**) |
| `streaming.plans*` / `listSubscribers` | `GET streaming/studio/plans` (any Studio role; inactive too), `POST streaming/plans`, `PATCH/DELETE …/:id` (Finance; the id is made once from the first name, e.g. `plan_monthly`; one plan is highlighted at a time); `GET streaming/subscribers` (Finance; empty until streaming takes payments) (**live**) |
| `listVoteOrders` (Studio) | `GET payments/orders?module=voting` (Finance or Super Admin): `{ id, reference, campaignId, participantId?, kind, votes, amountUGX, method, status: pending\|completed\|failed\|reversed, createdAt, campaignTitle, contestantName }`, newest first (**live**) |
| `listStreamPayments` | `GET payments/orders?module=streaming` (Finance role; answers with an empty list until streaming takes payments): `{ id, reference, kind: subscription\|renewal\|ppv, payerName, payerEmail, planId?, titleId?, amountUGX, method, status, createdAt, itemName }`, newest first. Written only by the PesaPal IPN and the Apple / Google notifications. Voting's list stays `?module=voting`; the two are never mixed |
| `streaming.ads` | `GET streaming/ads` (any Studio role), `PATCH streaming/ads` (Content Manager; a section sent alone is merged in; the ad tag is https:// only) (**live**) |
| `streaming.streamSite` | `GET stream/site` (public, read by the stream site and, for the community links, by the main website (no token); keep it public and non-secret), `PATCH stream/site` (Content Manager; sections merge, `rows` is replaced whole; hero ids that aren't titles are dropped; links https://, the announcement may also be a page like `/films`) (**live**) |
| `streaming.types*` | `GET streaming/types` (public), `POST`, `PATCH/DELETE …/:id` (Content Manager; the id stays when renamed; `409 type_in_use`; a name already there is a `409`) (**live**) |
| `streaming.categories*` / `advisories*` | `GET streaming/categories`, `GET streaming/advisories` (public), `POST`, `PATCH/DELETE …/:id` (Content Manager). Deleting one takes it off every title; renaming a warning renames it on every title (titles store warning names) (**live**) |
| `people.*` (Streaming › Cast & Crew) | `GET streaming/people` (any Studio role) → `[{ id, name, kind: "cast" \| "crew" \| "both", roles: string[] }]`; `POST streaming/people`, `PATCH/DELETE streaming/people/:id` (Content Manager). `name` 1–80 characters, unique in any letter case (`409`); `roles` up to 6, each ≤ 40 characters. Deleting a person changes no title: credits stay `{ name, role }` copies on each title. Admin realm only, never public. **Built, not deployed** (names are stored tidied: spaces trimmed and collapsed; blank and repeated roles dropped). The Studio hides the page and makes no call until `VITE_STREAMING_PEOPLE=true` |

## Endpoints: the stream site and the mobile app (member realm)

Both clients use exactly these paths. **W** marks endpoints stream.theartistry360.com uses, and **A** marks ones the Flutter app uses. "Me" always means the member in the access token; no route takes a member id. The app's demo files (`assets/demo/*.json` in the app repo) are exact examples of the responses, parsed by the same models as the live API.

**Live now (the stream site runs on these with `VITE_API_MOCKS=false`).** Where a shape differs from the tables below, this list is what the API answers:

- **The member:** `GET auth/me` → `{ id, name, email, avatar, provider, methods: ["google" | "apple"], subscription: { planId, status, renewsAt, cancelAtPeriodEnd, source: "web" } | null, purchases: titleId[] }`.
- **Studio Check:** `POST payments/orders/:reference/check` (Finance) asks PesaPal about one payment now and applies its answer → `{ reference, status, changed, message }`.
- **Sign-in:** Google and Apple only, `POST auth/google` / `auth/apple` `{ idToken, name? }` (the web uses Google's button and Apple's popup, as voting does), `auth/refresh`, `auth/logout`, `GET auth/me`. No email, password, phone or `GET auth/member/google` redirect yet.
- **Access:** `GET library/access` → `{ subscription: { planId, status: "active", renewsAt, cancelAtPeriodEnd } | null, purchases: titleId[], rentals: [{ titleId, expiresAt, started }] }`. A plan stays `active` to the end of what's paid; `renewsAt` is that end. Nothing renews by itself: each PesaPal payment adds the plan's days (30, 91, 365) on top.
- **Paying:** `POST payments/orders` `{ kind: "subscription", planId }` or `{ kind: "ppv", titleId }` (signed in) → `{ reference, redirectUrl }`; PesaPal returns the member to `STREAM_URL/payment/return?OrderMerchantReference=…`, which polls `GET payments/orders/:reference`. A rental is watchable for 24 hours from payment. `409 already_rented`, `409 not_for_sale`.
- **Playback:** `POST streaming/playback` (see Playback) → `{ url, expiresAt, duration, intro, captions: [{ lang, label, src }], adBreaks }` (`[0]`: a pre-roll, for a free title when ads are on and the viewer has no plan). Free titles play signed out; others `401`, then `403 locked` with `details.reason` `subscribe` or `rent` (+ `priceUGX`).
- **Library:** `GET library` → `{ watchlist, ratings, progress: { titles, episodes } }`, and all the rows below, plus `GET library/watchlist`, `library/ratings`, `library/progress` (Continue watching: `{ titleId: { seconds, duration, updatedAt, episodeId? } }`), `library/episode-progress` (`{ episodeId: { seconds, duration, done, updatedAt } }`); each write answers with its part. `PUT library/progress` takes no `done` (past 95% counts as watched). Public titles carry `ratings: { meh, like, love }`.
- **Comments:** as below; three reports from different members hide a comment. 5 posts a minute per member (`429`). Studio: `GET streaming/studio/comments?status=reported|hidden|all`, `PATCH …/:cid { hidden }` (restoring clears its reports), `DELETE …/:cid` (Content Manager).
- **Pictures:** posters, backdrops and episode stills sent as image data are stored in Spaces and come back as CDN links (`…cdn.digitaloceanspaces.com/images/…`); a link is kept as it is. Replacing or deleting one deletes its file.
- **Captions:** `PUT streaming/titles/:id/captions/:lang` and `PUT …/episodes/:episodeId/captions/:lang` `{ label, text }` (WebVTT or SRT, 1.5 MB), `DELETE` the same (Content Manager). Titles and episodes carry `captions: [{ lang, label, src }]`, `src` a WebVTT file on the CDN.
- **Ads:** `GET stream/ads` (public) → `{ enabled, frequencyCapPerHour, web{ adTagUrl, preroll, midrollEveryMinutes, skippableAfterSeconds }, app{ AdMob ids } }`. The web player requests a Google IMA pre-roll from `adTagUrl` for free viewers who aren't subscribed, at most `frequencyCapPerHour` an hour per browser. Mid-rolls come later.
- **Plan reminders:** an email three days before a plan ends and once when it has (Zoho). `POST payments/subscription/cancel` turns them off, `resume` back on.
- **Live updates:** Socket.IO namespaces `/public`, `/member`, `/admin` and `/organizer` (`VITE_REALTIME_URL`). Streaming sends `['site', 'titles' | 'stream-site' | 'ads' | 'comments']`, `['member', id]` for a member's own library and payments, and `['admin', 'stream-payments' | 'subscribers' | 'comments']`.
- **Account:** `GET payments/history` → `{ id, kind: subscription|purchase, planId?, titleId?, description, amountUGX, method, reference, status: paid|refunded, paidAt }`; `POST payments/subscription/cancel|resume` → the access above; `PATCH auth/me { name }`; `GET auth/sessions` → `[{ id, name, kind: phone|browser, lastActive, current }]` (this device first); `DELETE auth/sessions/:sessionId` (another device; 409 for this one); `POST auth/sessions/revoke-all`; `POST auth/me/delete { confirm: "DELETE" }` (payments kept, unlinked from the account). Email, phone, password and providers come later. The app sends `User-Agent: Artistry360App (iOS|Android)`, which names it in the sessions list. Its problem reports go to `POST enquiries` with the subject "App problem report" (no `support/reports` yet).

### Sign-in and session (`auth`)

| Endpoint | W | A | Notes |
|---|---|---|---|
| `POST auth/login` `{ email, password }` | ✓ | ✓ | → `{ accessToken, member }`, plus the refresh token: a cookie for web, `refreshToken` in the body for mobile (`X-Client: mobile`) |
| `POST auth/register` `{ name, email, password }` | ✓ | ✓ | Same answer as login. Field errors in `details.fieldErrors` |
| `POST auth/refresh`, `POST auth/logout` | ✓ | ✓ | The refresh token rotates every time; a reused old one revokes the whole session family |
| `GET auth/me` | ✓ | ✓ | The member and their access: `{ id, name, email, phone?, methods[], subscription?{ planId, status, renewsAt, cancelAtPeriodEnd, source: "app_store" \| "google_play" \| "web" }, purchases[] }` |
| `GET auth/member/google?next=` | ✓ | | The web's redirect flow (PKCE + state). Sets the cookie and returns to `next` (site paths only) |
| `POST auth/google` `{ idToken }`, `POST auth/apple` `{ idToken }` | | ✓ | The app's native sign-in sheets. Check the token against our client ids |
| `POST auth/otp/request` `{ phone }`, `POST auth/otp/verify` `{ phone, code }` | | ✓ | Ugandan numbers in +256 form, 6-digit code. A new number creates an account. Rate-limited |
| `POST auth/password/forgot` `{ email }`, `POST auth/password/reset` `{ token, password }` | ✓ | ✓ | Forgot: the same answer whether or not the email exists. Reset: single-use, 30 minutes, signs out other sessions |

### Catalogue and site (`streaming`, `stream`)

| Endpoint | W | A | Notes |
|---|---|---|---|
| `GET streaming/titles?published=true` | ✓ | ✓ | Every public title (published, or scheduled and its time has come, with something to watch: a ready video, or a released episode with one) with seasons (released, ready episodes only), cast, crew, trailer (ready ones, with its link), captions, ratings counts and access tier. **Never** a playback URL or upload details; `video` is `{ status, duration }` (a series: the total) (**live**; ratings counts later) |
| `GET streaming/titles/:id` | ✓ | ✓ | One title, same shape; `404` for anything not public (**live**) |
| `GET streaming/titles?q=` | ✓ | later | Search by title, story, cast and crew (**live**) |
| `GET streaming/types`, `GET streaming/categories` | ✓ | ✓ | `{ id, name, slug }` (**live**; `GET streaming/advisories` too) |
| `GET stream/site` | ✓ | ✓ | Hero ids, rows `{ id, label, source, enabled }`, community card, announcement (**live**) |
| `GET streaming/plans` | ✓ | | The web's plan list, active ones in order (prices for PesaPal) (**live**) |

### Playback (`streaming`)

| Endpoint | W | A | Notes |
|---|---|---|---|
| `POST streaming/playback` `{ titleId, episodeId?, quality?: "data_saver" }` | ✓ | ✓ | Checks access and checks access; a rental lasts 24 hours from payment. → `{ url, expiresAt, captions[], intro?{ start, end }, adBreaks[] }`: a **signed HLS link** valid for minutes. `403` + code `locked` when not entitled. Replaces the web's older `GET streaming/titles/:id/play`. **Live now:** → `{ url, expiresAt, duration, intro }`; the link is `…/streaming/play/<token>/master.m3u8`, good for 6 hours, and plays in hls.js or Safari / AVPlayer / ExoPlayer as is (the pieces come from the Spaces CDN, the playlists and the AES key from the API). Free titles play signed out; subscription and pay-per-view answer `401` signed out, then `403 locked` with `details.reason` (`subscribe` or `rent` + `priceUGX`) until payments land. A series needs `episodeId`; `409 not_ready` when there's no ready video. `quality`, captions, ad breaks and rentals come later |

### Library (`library`)

| Endpoint | W | A | Notes |
|---|---|---|---|
| `GET library` | ✓ | ✓ | `{ watchlist[], progress{ titles{ id: { seconds, duration, episodeId?, done, updatedAt } }, episodes{…} }, ratings{ id: "love" \| "like" \| "meh" } }` |
| `PUT library/watchlist/:titleId`, `DELETE …` | ✓ | ✓ | Add to or remove from My List |
| `PUT library/ratings/:titleId` `{ rating }`, `DELETE …` | ✓ | ✓ | Like, love, not for me; delete clears |
| `PUT library/progress` `{ titleId, episodeId?, seconds, duration, done }` | ✓ | ✓ | From the player every 5 s and on exit |
| `DELETE library/progress/:titleId`, `DELETE library/progress` | ✓ | ✓ | Viewing activity: one title, or all |
| `GET library/comment-likes` | ✓ | ✓ | Ids of comments the member liked |

These replace the web's earlier `me/watchlist` and `me/progress/:titleId`.

### Comments (`comments`)

| Endpoint | W | A | Notes |
|---|---|---|---|
| `GET streaming/titles/:id/comments` | ✓ | ✓ | Public, newest first: `{ id, author{ id, name }, body, spoiler, likes, createdAt }` |
| `POST streaming/titles/:id/comments` `{ body, spoiler }` | ✓ | ✓ | Signed in. 500 characters, plain text, control characters stripped. Rate-limited |
| `POST …/comments/:cid/like`, `POST …/comments/:cid/report`, `DELETE …/comments/:cid` | ✓ | ✓ | Like toggles. Delete is the author's own only |

### Payments (`payments`)

| Endpoint | W | A | Notes |
|---|---|---|---|
| `POST payments/orders` `{ planId \| titleId }` | ✓ | | → the PesaPal redirect. Only `POST payments/pesapal/ipn` marks it paid |
| `GET payments/catalog` | | ✓ | What the Studio sells, with each item's store products: `{ plans[{ id, name, priceUGX, interval, benefits, highlight, store{ apple, google } }], films{ rentalHours, offers[{ titleId, priceUGX, store }] } }` |
| `POST payments/apple/verify` `{ productId, transactionId, receipt, titleId? }` | | ✓ | Check with Apple, grant the plan or rental, → the member |
| `POST payments/google/verify` `{ productId, purchaseToken, titleId? }` | | ✓ | Check with Google, grant, → the member. Acknowledge the purchase server-side |
| `POST payments/apple/notifications`, `POST payments/google/rtdn` | | | Store webhooks (App Store Server Notifications v2, Google Real-Time Developer Notifications): renewals, refunds, cancellations. Verify their signatures |
| `GET payments/history` | ✓ | ✓ | `{ id, date, description, amountLabel, method, refunded }`, newest first, from every source. Replaces the web's `GET payments?mine` |
| `POST payments/subscription/cancel`, `POST payments/subscription/resume` | ✓ | ✓ | **Website plans only** (a store plan answers `409`; it's cancelled in the store). Access runs to `renewsAt`. Replaces the web's `PATCH payments/subscription` |

### Account (`account`, under `auth/me`)

| Endpoint | W | A | Notes |
|---|---|---|---|
| `PATCH auth/me` `{ name }` | ✓ | ✓ | → the member |
| `POST auth/me/email` `{ email, password? }`, `POST auth/me/email/verify` `{ email, code }` | ✓ | ✓ | A 6-digit code to the new address (one flow for web and app); tell the old address afterwards |
| `POST auth/me/phone` `{ phone }`, `POST auth/me/phone/verify` `{ phone, code }` | ✓ | ✓ | SMS code. The phone becomes a sign-in method |
| `POST auth/me/password` `{ current?, next }` | ✓ | ✓ | `current` is left out when setting a first password (Google, Apple or phone accounts). Signs out other sessions, → the member |
| `POST auth/me/providers/:provider`, `DELETE auth/me/providers/:provider` | | ✓ | Connect or disconnect Google or Apple. Never remove the last sign-in method (`409`) |
| `GET auth/sessions`, `DELETE auth/sessions/:id`, `POST auth/sessions/revoke-all` | ✓ | ✓ | Devices: `{ id, name, kind: "phone" \| "tablet" \| "browser" \| "tv", lastActive, place, current }` |
| `GET me/notification-preferences`, `PUT …` `{ newReleases, reminders }` | | ✓ | Account and billing messages can't be turned off |
| `POST me/devices` `{ platform, pushToken }`, `DELETE me/devices/:pushToken` | | ✓ | Push tokens (FCM). Sent once notifications are on |
| `POST support/reports` `{ message, diagnostics }` | | ✓ | Diagnostics: app version and phone model only |
| `POST auth/me/delete` `{ password?, confirm: "DELETE" }` | ✓ | ✓ | Erase the account (payment records kept only as the law requires, without personal details). `POST` with a body, because some proxies drop a `DELETE` body. Replaces the web's `DELETE auth/me` |

### Content and the app itself (`content`, `app`)

| Endpoint | W | A | Notes |
|---|---|---|---|
| `GET content/legal/:doc` | | ✓ | `terms`, `privacy`, `refunds`, `community`, `cookies`, `copyright`: `{ slug, title, updated, summary[], sections[{ id, title, blocks[] }] }`. A block is a string, `{ list }` or `{ table{ head, rows } }`. The same text as the websites |
| `GET content/faq` | | ✓ | `[{ question, answer }]`, edited in the Studio |
| `GET app/config` | | ✓ | Public, cached a minute: `minVersion` per platform, feature flags, maintenance message |

## Pay-per-view premiere pricing and editable billing periods (built on the server, November 2026)

**The full handoff, in build order with a test checklist, is `19-pricing-backend-handoff.md`; its "Server status" says what is live.** The entries below are the short form.

Built in the Studio and the stream site in demo mode. Against the live API nothing new is sent until `VITE_PRICING_V2=true` is set (the Studio then also shows the new screens). **The server is the only authority on price and on rental time.** What the pages show is for display.

1. **Titles** (`streaming/titles*`): `access` may carry `ppv: { premiereAt (ISO), earlyUGX, premiereUGX, standardUGX, premiereDays }`. Stages: before `premiereAt` early access (trailer free, full film buyable), the next `premiereDays` premiere, then standard. Defaults the Studio pre-fills: 100,000 / 50,000 / 1,000 / 14 days. Validate `earlyUGX >= premiereUGX >= standardUGX >= 500`, `premiereDays` 1 to 90. Return `access.priceUGX` = the price right now. A title with no `ppv` keeps its flat `priceUGX`. A title is visible during early access (published); `premiereAt` is not `releaseAt`.
2. **Orders** (`POST payments/orders` `{ kind: "ppv", titleId }`): compute the price from the stage at order creation, ignore any client amount; charges as `GET payments/charges`. If the stage changes between creating the order and paying, answer `409 price_changed` with the new price.
3. **Rentals:** `expiresAt = paidAt + 24 h` (`films.rentalHours` default 24). `GET library/access` returns `rentals[{ titleId, expiresAt }]`; `POST streaming/playback` returns `403 locked` `{ reason: "rent", stage, priceUGX, nextChangeAt }` when there is none or it ended. There is no "time to start" window any more.
4. **Billing periods:** `GET/POST streaming/billing-periods`, `PATCH/DELETE streaming/billing-periods/:id` `{ name, days (1 to 366), active }`; seeded `week` 7, `month` 30, `quarter` 91, `year` 365. A plan's `interval` is a period id. Refuse deleting a period a plan uses (`409 in_use`); switching it off hides it from the plan form. A period or price change applies to new payments only; subscribers keep the days they paid for. Public `GET streaming/plans` embeds `period: { name, days }`.
5. **Plans and access:** the monthly package (UGX 20,000) unlocks titles at the standard stage. Titles in early access or premiere stay pay-per-film even for subscribers.
6. **Defaults (optional):** the Studio keeps the 100,000 / 50,000 / 1,000 / 14-day defaults in this browser until a settings field exists (suggest `streaming/settings.ppvDefaults`).

## Swapping a service

```ts
// store/tanstackStore/services/content/newsApi.ts
import { http } from "@/store/tanstackStore/services/api/client";
import { useMockApi } from "@/store/tanstackStore/services/api/config";

export const listArticles = ({ signal }: RequestOptions = {}) =>
  useMockApi
    ? mockApi(articles.list, 250, signal)
    : http.get<Article[]>("content/news", { realm: "admin", signal });
```

The query factory, the hook and the page do not change.

Or drop the mock branch entirely once the route is stable. Then remove the fixture from `src/data/` if nothing else reads it.

## Security already in place (frontend)

- **Links entered in the Studio** (trailer, ad tag, announcement, WhatsApp links, images) accept only `https://` links, or a page on the site where a page makes sense (`utils/links.js`). `z.string().url()` alone accepts any scheme, `javascript:` and `data:` included, so never use it bare. The stream site checks the same links again before showing them (`safeHref`).
- **No open redirects:** the stream site's `?next=` after sign-in, sign-up and payment only ever goes to a page on the site (`safeNext`).
- **Security headers** on both sites (`public/_headers`): no framing (clickjacking), no MIME sniffing, a strict referrer policy, camera, microphone, location and payment off, HSTS, and a cross-origin opener policy that still allows Google sign-in popups.
- **Admin and member realms:** separate tokens, and each realm's cached data is removed on sign-out (`14-state-management.md`).

## Security items that must land with the backend

- A full Content-Security-Policy, once every script, image, font and media origin is fixed (Mux or Cloudflare Stream, the ad tag, PesaPal, Google).

- Delete `data/admins.js` and the mock login paths.
- Server-side role checks on every Studio route (MOU 3C roles).
- PesaPal IPN verification. The UI never marks a payment as paid.
- Free-vote checks (OTP, fingerprint, hashed IP) on the server.
- Signed, expiring video URLs; the provider webhook signature is verified.
- Store purchases verified server-side with Apple and Google before granting anything; the store webhooks' signatures are verified. The app's receipt alone never grants access.
- Daily MongoDB backups (MOU 4.4). Personal data handled under Uganda's Data Protection and Privacy Act 2019 (MOU 14.2).

## History

The February 2026 MERN guide (Mongo schemas for users, talent, news, gallery, campaigns, votes, inquiries; JWT walkthrough) can be recovered with `git show 10ba4e1^:BACKEND_INTEGRATION_GUIDE.md`, and the hosting guide with `git show 3d770cb^:HOSTING_DEPLOYMENT_GUIDE.md`. Their schemas are a starting point. This contract supersedes their routes.
