# 15 — Legal pages

| Page | URL | Source |
|---|---|---|
| User Agreement | `/user-agreement` | `pages/8.legal/user-agreement.jsx` |
| Voting Platform Terms | `/voting-terms` | `pages/8.legal/voting-terms.jsx` |
| Privacy Policy | `/privacy` | `pages/8.legal/privacy.jsx` + `content/privacy.js` |

**The Privacy Policy is shared with stream.theartistry360.com** (one company, one set of member accounts). Keep `pages/8.legal/content/privacy.js` and `content/company.js` identical to the stream repo's `src/pages/10.legal/content/`. It covers both sites: accounts, payments, watching, comments, talent bookings, enquiries, voting (Google sign-in), classes, and represented talent (full names private).

Linked from the footer, the talent booking form and the contact form. The stream site has the other consumer documents (Terms of Use, Refunds, Community Guidelines, Cookies & Ads, Copyright).

While `LEGAL_DRAFT` is true the page says it is a draft pending legal review. **Before launch**, work through the checklist in the stream repo's `docs/09-legal.md` (company details, PDPO registration, age policy, the time limits the drafts promise, retention, processors), then set `LEGAL_DRAFT = false` in both repos.

## App payments (1 October 2026)

The mobile app sells plans and film rentals through the App Store and Google Play (app repo, `docs/01-app-plan.md`, section 2). The legal pages now say so:

- **Terms › Plans and payments:** app payments go through Apple or Google, at the app's price, under their terms; one account across web and apps; app plans are cancelled in the store's subscriptions.
- **Refunds:** a new "Bought in the app" section. Apple and Google decide refunds (reportaproblem.apple.com, Google Play order history); we support the request when the fault is ours. App plans are cancelled in the store.
- **Privacy:**
  - Apple and Google are named as payment processors; card details never reach our servers, whichever way you pay;
  - a new row lists what the app collects (device type, app version, notification token, problem-report details);
  - Sign in with Apple is mentioned, including private relay emails.

`privacy.js` and `company.js` stay identical in both sites. The app shows the same text, exported by `tool/export_demo_json.mjs` in the app repo.
