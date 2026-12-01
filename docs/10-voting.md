# 10 — Voting Platform

**Rule:** a vote counts only once the server says so. Free votes are verified and paid votes are confirmed by PesaPal's IPN, never by the browser.

Source: MOU 3B, plus the client decisions locked in the original Voting Platform spec (Feb 2026, recovered from git `cd6ebd0^:VOTING_PLATFORM_PRD.md`).

## Roles

| Role | Who | Can |
|---|---|---|
| Super Admin | The Artistry360 team (Studio) | Approve or reject organisers and campaigns, see revenue, set commission and caps |
| Campaign Organiser | External bodies: pageants, festivals, awards (UI: "Campaign Manager") | Receives a Studio invite from Studio › Voting › Organisers; signs in at /organizer/login or accepts at /organizer/invite/:token; manages setup, contestants, results, promotion and payout requests. No public self-sign-up; Studio builds the campaign and sends the link |
| Voter | Anyone with the link | Browse, cast one free vote a day, buy Boost votes or a VIP package |

## Locked decisions

| # | Decision | Detail |
|---|---|---|
| 1 | **Organiser approval is manual** | Target review 24–48 h; the team is emailed on each request. Studio › Voting › Organiser requests: Approve & set up (opens Create Campaign pre-filled) or Decline |
| 2 | **Commission: 40% The Artistry360 / 60% organiser** | Configurable by Super Admin (MOU: "configurable platform commission"). See open question 1 |
| 3 | **PesaPal** | MTN MoMo, Airtel Money, Visa, Mastercard; confirmed server-side by IPN webhook |
| 4 | **Free vote: maximum strictness** | Phone OTP + device fingerprint + hashed IP; all three must pass; one free vote per voter per day |
| 5 | **3 active campaigns per organiser** | Super Admin can change it per organiser |
| 6 | **Payouts at campaign end** | Within 14 business days, by bank or mobile money; payout history for both sides |
| 7 | **Every campaign approved before going live** | Submitted as "Pending Review", invisible until approved; organiser emailed either way |

## Open questions for the client

1. **Commission example.** The spec's heading says 40/60, but its worked example (600 UGX → 60 UGX to The Artistry360) is 10%, and its revenue diagram shows 15%. The site's Voting Terms, the organiser sign-up and the boost modal all say **40%**. Confirm 40% before PesaPal settlement is built.
2. **Free-vote sign-in.** The vote window signs voters in with **Google or Apple** (`sections/campaignDetail/VoteSteps.jsx`, live), with the device and hashed-IP checks of decision 4 on the server. Decision 4 and the MOU say **phone OTP**. Confirm with the client whether OTP is still wanted; it would be a third option in the same step.

## What exists (UI, mock data)

| Piece | Where |
|---|---|
| Voting hub, ongoing / finished / how-to-vote | `pages/6.voting/voting.jsx`, `ongoing.jsx`, `finished.jsx`, `how-to-vote.jsx` |
| Campaign page: countdown, leaderboard, share | `campaign-detail.jsx` + `sections/campaignDetail/` |
| Vote window, one dialog in steps: choose → sign in (Google or Apple) → vote counted; or choose → buy (any number from 1 to 10,000, typed or with − and +; UGX only) → PesaPal → votes added. No card or phone fields on our pages: PesaPal's own page opens inside the window. VIP from the campaign page asks who gets the instant votes (nobody is chosen for the voter) | `VoteWindow.jsx`, `VoteSteps.jsx`, `BuyVotesStep.jsx`. Demo mode keeps the daily limit and adds votes in this browser |
| "Run a campaign" request (react-hook-form + zod; no password), how it works, request sent | `organizer-signup.jsx` + `sections/organizer/` |
| Studio organiser requests queue | `StudioDashboard/pages/5.voting/requests/`; data in `services/voting/organisersApi.ts` |
| Studio voting (Overview, Campaigns, Requests, Revenue) | `StudioDashboard/pages/5.voting/`; one set of records in `services/voting/votingStore.ts` shared with /voting |
| Terms | `pages/8.legal/voting-terms.jsx`, `user-agreement.jsx` |
| Registration fee and audition videos: the Studio sets a fee per campaign (each school its own) and a YouTube link per contestant; on /voting the video is locked until anyone pays the fee once for that contestant, then it plays for everyone. Behind `VITE_VOTING_REGISTRATION` (off live until the server has it) | Studio: `campaigns/sections/CampaignForm.jsx`, `ContestantsPanel.jsx`; /voting: `AuditionVideo.jsx`, `RegistrationStep.jsx`, `VoteWindow.jsx`. Server work: `21-registration-fee-backend-handoff.md` |

## Adding contestants (Studio and organiser)

Both dashboards have **Add many**: drop in photos named after each person (`Aisha Nakamura.jpg`) and the contestant's `fullName` is read from the file name in the browser (extension and `_`/`-` stripped, "(1)" copy markers dropped, all-lower or all-upper names title-cased). The admin sees and can correct every name in a preview before anything is sent, and the photo is resized in the browser to a 600 px-wide JPEG. A pasted list or CSV (`Name, short bio`) still works and pairs photos by file name or line number. **Nothing changes for the server**: it still receives ordinary `fullName`, `bio` and `photo` fields. The organiser's `POST organizer/campaigns/:id/contestants` already takes `{ rows }`; the Studio sends one `POST` per contestant (see `12-backend-integration.md`).

## Still to build

- The server side of registration fees and audition videos (`21-registration-fee-backend-handoff.md`); the screens are built.
- Server-emailed organiser reports (votes and revenue per campaign, payouts). The organiser dashboard and invite-based login are already built.
- The commission setting and the payout run in the Studio.
- Flags for unusual patterns in Studio › Campaign › Votes (many free votes from one network or device). The breakdown, the records-match check and the list of every vote are built.
- Checking VIP tickets at the event (a Studio lookup by ticket code). Free votes, paid votes and the VIP checkout are live.
- Short share links. Each contestant already has their own link (`/voting/:id?contestant=:contestantId`, from the vote window's share box): it opens their vote window (at their card once voting has closed), and its WhatsApp / X preview shows their photo and "Vote for …" (`netlify/edge-functions/seo.js`, `contestantSeo` in `src/seo/seo.js`).
