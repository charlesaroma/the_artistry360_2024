# The Artistry360 — Product Requirements

**Source:** MOU A360-RTH-MOU-2026-01 (18 Sept 2026) between Thee Artistry360 (U) SMC Ltd (the Client; Alexon Audax Mulookozi, Founder) and Raijin Tech Hub Co. Ltd (the Developer; Charles Aroma O, Director). Target completion 30 November 2026.

## Why

The Artistry360 is an acting academy and creative arts brand in Kampala. It trains, develops and showcases screen actors, and produces film content. It needs one digital home: a website with voting, an admin Studio, a streaming platform and a mobile streaming app (MOU 1.1–1.2).

## Products

| Code | Product | Where | Repo |
|---|---|---|---|
| A | Main website | theartistry360.com | **this repo** |
| B | Voting platform | theartistry360.com/voting | **this repo** |
| C | Studio Dashboard (admin) | studio.theartistry360.com → served at `/studio` | **this repo** |
| D | Streaming platform (web) | stream.theartistry360.com | separate |
| E | Mobile streaming app (Flutter, Android & iOS) | stores | separate |

## Users

- **Visitors:** learn about the academy, productions, classes, events; get in touch.
- **Voters:** one verified free vote a day; paid Boost and VIP votes.
- **Campaign organisers:** approved external bodies running their own campaigns.
- **Members / subscribers:** watch live classes and replays; subscription, pay-per-view or the free ad-supported class.
- **Studio staff:** Super Admin, Content Manager, Finance, Moderator.

## Requirements by product

**A. Main website.** Home (hero, highlights, featured productions, upcoming events, CTAs); About (story, vision, mission, founder and team, partners); Academy and programmes (classes, intakes, fees info, enrolment enquiry form); Productions (films) and gallery; Events and news (managed from the Studio); Contact (form, map, phone, email, WhatsApp, socials); links to streaming; responsive; on-page SEO; Voting Terms, User Agreement and Privacy Policy.

**B. Voting.** Campaigns by The Artistry360 and approved organisers; organiser sign-up with manual approval; admin approval of every campaign; campaign page with poster, countdown, contestants, live leaderboard, share link; one free vote per day per voter (phone OTP + device fingerprint + hashed IP); paid Boost and VIP packages priced per campaign through PesaPal (MTN MoMo, Airtel Money, Visa, Mastercard); organiser dashboard with analytics, revenue and payout history; configurable commission. Details and locked decisions: `10-voting.md`.

**C. Studio.** Role-based login; manage pages, programmes, events, news, gallery, team; voting control (approvals, monitoring, results, revenue, payouts); streaming content (video uploads, thumbnails, trailers, categories, cast and crew, release scheduling); users and subscribers; enquiries inbox; payment reports; analytics overview.

**D. Streaming (web).** Email, phone or Google sign-in; scheduled live acting classes with timetable, reminders, live chat or Q&A, attendance; replays in an on-demand library with search and categories; adaptive HLS, continue watching, watch list; monthly subscription and pay-per-view through PesaPal; free tier with Google IMA video ads; signed expiring links, no downloads.

**E. Mobile.** Flutter app for streaming only, same accounts and subscriptions; live classes, replays, continue watching, watch list, profile, push reminders; free class via AdMob; published under the Client's store accounts.

## Screen, not stage

The Artistry360 works in **screen film only, not theatre** (confirmed by the Client, 25 Sept 2026). The MOU text mentions "stage plays" (clauses 1.1, 3A); read those as films. There are no stage-play types, categories or copy anywhere in the product.

## Out of scope

Live streaming of events other than classes (performances, premieres, voting finales) is a change request (MOU 3.2, 10.1).

## Milestones (MOU 5.1)

| Phase | Dates | Milestone |
|---|---|---|
| 1. Discovery & design | 21 Sep – 3 Oct | Designs approved |
| 2. Main website & voting | 5 Oct – 24 Oct | Website live |
| 3. Dashboard & streaming | 19 Oct – 14 Nov | Streaming live |
| 4. Mobile app & handover | 2 Nov – 30 Nov | Final handover |

## Naming

The streaming brand is still open. The Client suggested a "-Flix" name; the shortlist is ArtistryFlix (recommended), A360 Flix, ActFlix, ClassFlix and ScreenFlix. The URL stays `stream.theartistry360.com`. Run a trademark and store-name check before committing, because "-flix" marks have been challenged before.
