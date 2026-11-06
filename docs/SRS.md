# The Artistry360 — Software Requirements (this repo)

Scope: products A (website), B (voting) and C (Studio) from `PRD.md`. IDs are stable; reference them in commits and issues.

## Functional

| ID | Requirement | Status |
|---|---|---|
| A-1 | Home page with hero, highlights, events, CTAs | done (content pending) |
| A-2 | About page: story, vision, mission, founder, team, partners | partial (story, vision, mission, founder, pillars done; team, partners pending) |
| A-3 | Classes/programmes with enrolment enquiry form | partial (no enquiry form) |
| A-4 | Productions and gallery | partial (gallery only) |
| A-5 | Events and news list + detail, Studio-managed | partial (home strip; Studio CRUD) |
| A-6 | Contact: validated form, map, phone, email, WhatsApp, socials | partial (form; map pending) |
| A-7 | Legal: Voting Terms, User Agreement, Privacy Policy | partial (no Privacy Policy) |
| A-8 | On-page SEO per route | done (`18-seo.md`) |
| B-1 | Campaign hub, ongoing, finished, how to vote | done (mock) |
| B-2 | Campaign page with countdown, leaderboard, share | done (mock) |
| B-3 | Free vote, 1/day, OTP + fingerprint + hashed IP | pending (backend) |
| B-4 | Boost and VIP purchase through PesaPal with IPN | UI only |
| B-5 | Organiser requests, manual approval | request form and Studio queue done (demo); emails with the backend |
| B-6 | Organiser dashboard: analytics, revenue, payouts | pending |
| B-7 | Configurable commission; 3-campaign cap | pending |
| C-1 | Studio login, separate realm, guarded routes | done (mock auth) |
| C-2 | Role-based access (4 roles) | pending |
| C-3 | Content management: news, gallery | done (mock) |
| C-4 | Content management: pages, programmes, events, team | pending |
| C-5 | Voting control: approvals, monitoring, revenue, payouts | partial (campaign list) |
| C-6 | Streaming: upload with progress, metadata, artwork, cast/crew, access, scheduling | done (mock transport) |
| C-7 | Streaming: live class schedule and OBS ingest | done (mock) |
| C-8 | Streaming: categories | done (mock) |
| C-9 | Users/subscribers, enquiries inbox, payment reports, analytics | pending |

## Non-functional

| ID | Requirement |
|---|---|
| N-1 | Responsive from 375 px; touch targets ≥ 44 px |
| N-2 | WCAG 2.2 AA: labelled fields, announced errors, visible focus, reduced motion honoured |
| N-3 | Code split per route and per Studio module; entry bundle under 120 KB gzip |
| N-4 | No card data or passwords in the browser beyond the login form; tokens per realm |
| N-5 | Video uploads resumable and direct to the provider; never through the API server |
| N-6 | Personal data handled under the Data Protection and Privacy Act 2019 (MOU 14.2) |
| N-7 | SSL on all domains; daily database backups (MOU 4.4) |
