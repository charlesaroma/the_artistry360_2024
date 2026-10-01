# 10 — Voting Platform

**Rule:** a vote counts only once the server says so. Free votes are verified and paid votes are confirmed by PesaPal's IPN, never by the browser.

Source: MOU 3B, plus the client decisions locked in the original Voting Platform spec (Feb 2026, recovered from git `cd6ebd0^:VOTING_PLATFORM_PRD.md`).

## Roles

| Role | Who | Can |
|---|---|---|
| Super Admin | The Artistry360 team (Studio) | Approve or reject organisers and campaigns, see revenue, set commission and caps |
| Campaign Organiser | External bodies: pageants, festivals, awards | Run their own campaigns after approval: participants, pricing, analytics, payouts |
| Voter | Anyone with the link | Browse, cast one free vote a day, buy Boost votes or a VIP package |

## Locked decisions

| # | Decision | Detail |
|---|---|---|
| 1 | **Organiser approval is manual** | Target review 24–48 h; admin is emailed on each sign-up |
| 2 | **Commission: 40% The Artistry360 / 60% organiser** | Configurable by Super Admin (MOU: "configurable platform commission"). See open question 1 |
| 3 | **PesaPal** | MTN MoMo, Airtel Money, Visa, Mastercard; confirmed server-side by IPN webhook |
| 4 | **Free vote: maximum strictness** | Phone OTP + device fingerprint + hashed IP; all three must pass; one free vote per voter per day |
| 5 | **3 active campaigns per organiser** | Super Admin can change it per organiser |
| 6 | **Payouts at campaign end** | Within 14 business days, by bank or mobile money; payout history for both sides |
| 7 | **Every campaign approved before going live** | Submitted as "Pending Review", invisible until approved; organiser emailed either way |

## Open questions for the client

1. **Commission example.** The spec's heading says 40/60, but its worked example (600 UGX → 60 UGX to The Artistry360) is 10%, and its revenue diagram shows 15%. The site's Voting Terms, the organiser sign-up and the boost modal all say **40%**. Confirm 40% before PesaPal settlement is built.
2. **Free-vote sign-in.** The campaign page opens a Google sign-in prompt for the free vote (`sections/payment/GoogleSignInPrompt.jsx`), but decision 4 and the MOU require **phone OTP**. Replace the prompt with OTP when the backend lands.

## What exists (UI, mock data)

| Piece | Where |
|---|---|
| Voting hub, ongoing / finished / how-to-vote | `pages/6.voting/voting.jsx`, `ongoing.jsx`, `finished.jsx`, `how-to-vote.jsx` |
| Campaign page: countdown, leaderboard, share, vote modal | `campaign-detail.jsx` + `sections/campaignDetail/` |
| Boost / VIP payment modal (UGX/USD/KES display, MoMo/Airtel/card) | `sections/payment/BoostPaymentModal.jsx`; ends in a mock success |
| Organiser sign-up (react-hook-form + zod), pending confirmation | `organizer-signup.jsx` + `sections/organizer/` |
| Studio campaign list, create, Live/Completed | `StudioDashboard/pages/5.voting/` |
| Terms | `pages/8.legal/voting-terms.jsx`, `user-agreement.jsx` |

## Still to build

- Organiser dashboard (analytics, revenue per campaign, payouts), for approved organisers.
- Studio approval queues for organisers and campaigns, the commission setting and the payout run.
- Server-side free-vote verification and PesaPal order + IPN.
- Short share links and Open Graph images per campaign, so shared links preview well on WhatsApp and X.
