# 21. Backend handoff: registration fees and audition videos

For Josh. The Studio and /voting screens are built and run on mocks (demo mode). This page is what the API has to do before we switch them on live. Same rule as the other modules: **the server is the only authority on the fee and on who has paid**. The page shows the fee for display; never trust an amount, or a "paid" flag, sent by a client.

**Nothing changes on the live site until you're ready.** Everything new is behind one switch, `VITE_VOTING_REGISTRATION=true`. While it is off (as it is now in `.env.production`), the Studio shows no fee or video fields and sends neither, /voting shows no videos, and nothing new is called. Tell us when it is deployed and we add the switch.

---

## Server status

| Section | Status |
|---|---|
| 2. Data | Built, not deployed |
| 3. Studio writes | Built, not deployed |
| 4. Public read (video withheld until paid) | Built, not deployed |
| 5. The order (`kind: "registration"`) | Built, not deployed |
| 6. Studio lists and revenue | Built, not deployed |

Built on the server as specified and checked locally against section 8 (with a stand-in for PesaPal). Not on the live API yet: keep `VITE_VOTING_REGISTRATION` off in production until Josh says it's deployed. Notes from the build:

- A contestant whose fee is paid can't be removed (`409`), like one with votes.
- A fee paid twice: Finance gets the Studio notification `registration-refund` ("A contestant's registration fee is paid twice (refund it)"), linking to Voting › Transactions.
- `GET voting/studio/campaigns`: `orders` still counts vote and VIP payments only; registration payments are in `revenueFromRegistrationUGX`. The organiser portal's campaign `revenueUGX` leaves registration fees out.
- Studio overview activity: "Registration fee paid", detail "<contestant> in <campaign>". The maintenance chart counts registration fees under votes.

---

## 1. What it is

The client trains students in schools and puts them up for voting. Each school charges a **registration fee**, and today it is paid in cash through teachers, some of which never reaches the company. Each student's **audition video** is on YouTube (unlisted).

Now:

1. In the Studio, the admin sets **the registration fee on the campaign** (one campaign per school; each school's fee is different, so it is never fixed). Empty means no fee.
2. The admin pastes **each student's YouTube link** on their contestant (Studio › Voting › Campaigns › a campaign › Contestants › Add or the pencil).
3. On /voting, tapping a student shows their video **locked**: "Pay registration fee to watch". Anyone can pay it (a parent, a relative), with no account, through PesaPal, like bought votes.
4. Once PesaPal confirms, that student's video is **open to everyone, for good**. One payment per student: the mother doesn't pay again after the father has.
5. Voting is not affected: anyone can still vote for any student, paid or not.

The money is The Artistry360's own: it goes into the campaign's revenue, but **not** into an organiser's share or payouts.

---

## 2. Data

```jsonc
// Campaign: one new field
{
  "registrationFeeUGX": 20000   // whole shillings; null (or 0) = no fee, videos play freely. Optional.
}

// Contestant (Studio only): two new fields
{
  "auditionUrl": "https://youtu.be/dQw4w9WgXcQ", // a YouTube link; "" or null = no video
  "registrationPaidAt": "2026-11-30T09:12:00Z"   // set by the server when the fee is paid; null while unpaid. Never written by a client.
}
```

---

## 3. Studio writes (admin realm, Content Manager as today)

| Call | Notes |
|---|---|
| `POST` / `PATCH voting/studio/campaigns(/:id)` | Accept `registrationFeeUGX`: `null` or a whole number ≥ 0 (`0` stored as `null`), else `422`. It may change at any time and reaches only new payments (like the vote price), with the change in the audit log. A student already paid stays paid. |
| `POST voting/studio/campaigns/:id/contestants`, `PATCH voting/studio/contestants/:id` | Accept `auditionUrl`: `""`/`null` clears it; otherwise it must be an `https` YouTube link from which you can read an 11-character video id (`youtube.com/watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`, `/live/`), else `422` (field `auditionUrl`). Store the link; work out the id when reading. Ignore `registrationPaidAt` if a client sends it. |
| `GET voting/studio/campaigns/:id/contestants` | Return `auditionUrl` and `registrationPaidAt` on each contestant. |
| `GET voting/studio/campaigns` | Return `registrationFeeUGX`, plus `revenueFromRegistrationUGX` (completed registration orders) next to `revenueFromVotesUGX` / `revenueFromVipUGX`, and include it in `revenueUGX`. |

Organisers (`/organizer` portal) don't set either field: their contestant writes ignore `auditionUrl`, and their campaign edits can't touch the fee (as with prices today).

---

## 4. Public read: the video is withheld until paid

`GET voting/campaigns/:id` → `{ campaign, participants }`, as today, with:

- `campaign.registrationFeeUGX` (so the page can show the price).
- Each participant: **never** `auditionUrl` or `registrationPaidAt`. Instead:

```jsonc
"audition": null                                  // no video
"audition": { "locked": true }                    // fee set and unpaid: NO video id in the answer
"audition": { "locked": false, "videoId": "dQw4w9WgXcQ" } // paid, or the campaign has no fee
```

**This is the security rule of the whole feature**: while it's locked, the answer must not contain the link or the id anywhere, or anyone could watch without paying by reading the page. The page builds the YouTube player from `videoId` only (`youtube-nocookie.com/embed/<id>`).

The public list `GET voting/campaigns` doesn't need `audition`.

---

## 5. The order: `POST payments/orders` `{ kind: "registration", campaignId, participantId }`

No sign-in (like bought votes; rate-limited per IP) → `{ reference, redirectUrl }`, then exactly the same PesaPal window, return page (`/payment/return/:campaignId`) and polling of `GET payments/orders/:reference` as votes.

1. **Price on the server**: the campaign's `registrationFeeUGX` at order time, plus the usual charges (`GET payments/charges`), as votes. Ignore any amount from the client.
2. Errors:
   - `404` campaign not found or not published; `422` the contestant isn't in it.
   - `409 no_fee`: the campaign has no fee.
   - `409 already_paid`: this contestant's fee is already paid. (The page then refreshes and shows the open video.)
3. Allowed whatever the voting phase (upcoming, live or ended): it's the school's fee, not a vote.
4. Two people paying at once: both may reach PesaPal. On the IPN, the first completed one sets `registrationPaidAt`; a second completed one for the same contestant stays recorded as a normal completed payment and gets a "refund it" notification to Finance (as with ticket `seats_gone`).
5. **Only PesaPal's word unlocks** (the IPN or the server's check). On `completed`: set the contestant's `registrationPaidAt`. A **reversed** payment clears it again (the video locks) unless another completed registration order covers it.
6. `GET payments/orders/:reference` returns `kind: "registration"`, `votes: 0`, `amountUGX`, `campaignId`, `participantId`, as for other orders.
7. Audit-log the unlock and any reversal.

---

## 6. Studio lists and revenue

- `GET payments/orders?module=voting` includes registration orders with `kind: "registration"`, `votes: 0`, and the contestant's name. The Studio's Voting › Transactions shows them as "Registration fee" and can filter by it.
- Revenue: see section 3. Registration fees are **not** counted in an organiser's revenue, share or payouts (organiser `results`/`payouts` stay votes + VIP).
- Studio overview's revenue chart: count them under Voting.

---

## 7. Security and permissions

- `auditionUrl`, `registrationPaidAt` and a locked contestant's video id never leave the admin realm (section 4).
- Only PesaPal's word sets or clears `registrationPaidAt`; no endpoint lets a client set it.
- The fee is read from the campaign at order time; the amount PesaPal is asked for is the server's.
- Content Manager sets fees and links (as with prices); Finance and Super Admin see the payments.

---

## 8. Test checklist

- [ ] `PATCH` a campaign with `registrationFeeUGX: 20000`, then `null`, then `0` (stored as `null`), then `-5` or `"abc"` (`422`).
- [ ] `PATCH` a contestant with a `youtu.be/…` link, a `watch?v=` link, `""` (cleared), and `https://example.com` (`422`).
- [ ] Public `GET voting/campaigns/:id` with a fee: a student with a link shows `{ locked: true }` and the answer contains neither the link nor the id (search the raw JSON for it); a student without a link shows `audition: null`.
- [ ] Same campaign with no fee: `{ locked: false, videoId }`.
- [ ] Order for a locked student → PesaPal → IPN `completed` → the public read shows `{ locked: false, videoId }` for everyone (a second browser, signed out).
- [ ] A second order for the same student → `409 already_paid`.
- [ ] Order on a campaign with no fee → `409 no_fee`; a contestant from another campaign → `422`.
- [ ] Reverse the payment → locked again.
- [ ] The order appears in `payments/orders?module=voting` as `registration`, and in the campaign's `revenueFromRegistrationUGX` and `revenueUGX`, but not in the organiser's results or payouts.
- [ ] An organiser's contestant `PATCH` with `auditionUrl` leaves the stored link unchanged.

---

## 9. Before going live: YouTube's terms

YouTube's API and embedding terms may not allow charging people to watch YouTube videos embedded on our site. Please check the current terms (or we ask the client to). If it isn't allowed, the same contract works with our own video host instead (the one streaming uses): the Studio uploads the video rather than pasting a link, and `audition.videoId` becomes a signed, short-lived playback URL given only once unlocked. The pages and the payment flow stay as they are.

---

## What stays with us (frontends)

Built, behind `VITE_VOTING_REGISTRATION` (in `src/store/tanstackStore/services/api/config.ts`):

- Studio: the fee field in the campaign form (Pricing), the fee in the campaign panel, the YouTube field and an edit button on each contestant, "Fee paid / Fee not paid" on each contestant, "Registration fee" in Transactions (with a filter) and a Registration column in Revenue.
- /voting: a lock or play mark on each student's photo, the video (locked or playing) in the vote window, the "Registration fee" step with the fee and charges, PesaPal, and "Registration fee paid" with the video once it opens. Coming back from PesaPal in a full tab opens the same.
