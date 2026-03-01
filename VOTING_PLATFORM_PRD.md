# 🗳️ Multi-Tenant Voting Platform — Product Spec

> Artistry360 Voting-as-a-Service
> Status: Planning | Date: March 1, 2026

---

## 1. Problem Statement

External organizations (e.g., _Miss Tourism Uganda_, _School Film Festivals_, _Music Awards_) want to
run voting campaigns on the Artistry360 platform. Currently, only the Artistry360 admin can manage
campaigns. This feature opens the platform to **Campaign Organizers** who can self-serve.

---

## 2. User Roles

| Role                   | Who                                          | Access                                                                                  |
| ---------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Super Admin**        | Artistry360 team                             | Full platform control, approve/reject organizers, revenue dashboard, platform settings  |
| **Campaign Organizer** | External clients (e.g., Miss Tourism Uganda) | Create & manage their own campaigns, add participants, set vote pricing, view analytics |
| **Voter (Public)**     | Anyone with the link                         | Browse campaigns, cast 1 free vote/day, purchase boost votes, become VIP voter          |

---

## 3. User Flows

### Flow A: Campaign Organizer Onboarding

```
Visit artistry360.com/voting
       │
       ▼
  "Run Your Campaign" CTA
       │
       ▼
  Sign Up Form ──────────────────────────────┐
  (Name, Org, Email, Password, Phone)        │
       │                                     │
       ▼                                     │
  Email Verification                         │
       │                                     │
       ▼                                     │
  Account Pending Approval ◄─── Super Admin  │
  (or auto-approve)            reviews       │
       │                                     │
       ▼                                     │
  Organizer Dashboard ──→ Create Campaign    │
                                             │
```

### Flow B: Campaign Creation

```
Organizer Dashboard
       │
       ▼
  "Create New Campaign"
       │
       ▼
  ┌──────────────────────────────────────┐
  │ Campaign Details Form                │
  │                                      │
  │  • Campaign Name                     │
  │  • Description                       │
  │  • Poster / Thumbnail (image upload) │
  │  • Start Date & End Date             │
  │  • Category (Beauty, Film, Music...) │
  │                                      │
  │ Vote Pricing                         │
  │  • Free votes per day: [1]           │
  │  • Boost price per vote: [600 UGX]   │
  │  • VIP package price: [50,000 UGX]   │
  │  • VIP votes included: [100]         │
  │                                      │
  │ Participants                         │
  │  • Name, Photo, Bio (add multiple)   │
  └──────────────────────────────────────┘
       │
       ▼
  Campaign Live ──→ Shareable Link:
  artistry360.com/vote/miss-tourism-2026
```

### Flow C: Public Voter Experience

```
Voter opens shared link
  artistry360.com/vote/miss-tourism-2026
       │
       ▼
  ┌─────────────────────────────────────────┐
  │  Campaign Landing Page                  │
  │                                         │
  │  [Campaign Poster/Banner]               │
  │  Title: Miss Tourism Uganda 2026        │
  │  Desc: Vote for your favorite...        │
  │  Timer: 12d : 3h : 45m remaining        │
  │                                         │
  │  ┌─────────┐ ┌─────────┐ ┌─────────┐   │
  │  │ Photo   │ │ Photo   │ │ Photo   │   │
  │  │ Sarah M.│ │ Grace K.│ │ Diana N.│   │
  │  │ 12,400  │ │ 11,200  │ │ 9,800   │   │
  │  │ [VOTE]  │ │ [VOTE]  │ │ [VOTE]  │   │
  │  └─────────┘ └─────────┘ └─────────┘   │
  │                                         │
  │  Vote Options:                          │
  │  🟢 Free Vote (1/day)                  │
  │  ⚡ Boost Votes (600 UGX each)          │
  │  👑 VIP Voter (50,000 UGX = 100 votes) │
  └─────────────────────────────────────────┘
```

---

## 4. Feature Breakdown

### 4A. Campaign Organizer Dashboard

| Feature                 | Description                                                                |
| ----------------------- | -------------------------------------------------------------------------- |
| **Dashboard Home**      | Active campaigns count, total votes across campaigns, revenue earned       |
| **Create Campaign**     | Form with all campaign details, participant management, pricing config     |
| **Manage Participants** | Add/edit/remove participants, upload photos, reorder                       |
| **Vote Pricing**        | Set boost price per vote (e.g., 600 UGX), set VIP package price + votes    |
| **Analytics**           | Real-time leaderboard, vote breakdown (free vs paid), revenue per campaign |
| **Campaign Settings**   | Edit details, pause/resume, extend end date, generate shareable link       |
| **Payment History**     | All vote purchases made on their campaigns                                 |

### 4B. Public Voting Page

| Feature              | Description                                                                   |
| -------------------- | ----------------------------------------------------------------------------- |
| **Campaign Listing** | Grid of all active campaigns with poster, title, vote count, time remaining   |
| **Campaign Detail**  | Full participant list with photos, vote counts, leaderboard                   |
| **Free Vote**        | 1 vote per day per user (tracked by IP + fingerprint or optional phone/email) |
| **Boost Votes**      | Pay per vote at the organizer's set rate                                      |
| **VIP Voter**        | Bulk vote package at organizer's set rate                                     |
| **Shareable Link**   | e.g., `artistry360.com/vote/miss-tourism-2026` (slug-based)                   |

### 4C. Super Admin Controls

| Feature                 | Description                                                    |
| ----------------------- | -------------------------------------------------------------- |
| **Organizer Approval**  | Approve/reject new organizer sign-ups                          |
| **Platform Commission** | Set % cut from all vote payments (e.g., Artistry360 takes 15%) |
| **Campaign Moderation** | Review, flag, or remove inappropriate campaigns                |
| **Revenue Dashboard**   | Total platform revenue, per-campaign breakdown                 |
| **Featured Campaigns**  | Pin campaigns to the top of the public listing                 |

---

## 5. Database Schema Changes

### New/Modified Collections

```
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│     Users        │     │  VotingCampaigns      │     │  Participants   │
│─────────────────│     │──────────────────────│     │─────────────────│
│ _id             │     │ _id                  │     │ _id             │
│ name            │     │ organizer (→ User)   │     │ campaign (→ VC) │
│ email           │     │ title                │     │ name            │
│ password        │     │ slug                 │     │ photo           │
│ role ───────────┤     │ description          │     │ bio             │
│  • super_admin  │     │ poster               │     │ voteCount       │
│  • organizer    │     │ startDate            │     │ order           │
│  • voter        │     │ endDate              │     │ status          │
│ orgName         │     │ status               │     └─────────────────┘
│ isApproved      │     │ category             │
│ phone           │     │ freeVotesPerDay [1]  │     ┌─────────────────┐
└─────────────────┘     │ boostPricePerVote    │     │     Votes       │
                        │ vipPackagePrice      │     │─────────────────│
                        │ vipVotesIncluded     │     │ _id             │
                        │ totalVotes           │     │ campaign (→ VC) │
                        │ totalRevenue         │     │ participant     │
                        │ isPublic             │     │ voterIdentifier │
                        │ isFeatured           │     │ type (free/     │
                        └──────────────────────┘     │       boost/vip)│
                                                     │ amount          │
                                                     │ paymentRef      │
                                                     └─────────────────┘
```

### User Schema (Updated)

```javascript
{
  name:        String,
  email:       String (unique),
  password:    String (hashed),
  role:        "super_admin" | "organizer" | "voter",
  orgName:     String,        // For organizers: "Miss Tourism Uganda"
  phone:       String,
  isApproved:  Boolean,       // Super admin must approve organizers
  avatar:      String,
  createdAt:   Date,
}
```

### VotingCampaign Schema (Updated)

```javascript
{
  organizer:        ObjectId → User,   // Who owns this campaign
  title:            String,
  slug:             String (unique),    // URL-friendly: "miss-tourism-2026"
  description:      String,
  poster:           String,             // Campaign banner image URL
  category:         "Beauty" | "Film" | "Music" | "Education" | "Other",
  startDate:        Date,
  endDate:          Date,
  status:           "Draft" | "Active" | "Paused" | "Ended",
  isPublic:         Boolean,
  isFeatured:       Boolean,            // Super admin can feature campaigns

  // Vote Pricing (organizer configurable)
  freeVotesPerDay:  Number (default: 1),
  boostPricePerVote: Number (default: 600),  // UGX
  vipPackagePrice:  Number (default: 50000), // UGX
  vipVotesIncluded: Number (default: 100),

  // Aggregated stats
  totalVotes:       Number,
  totalRevenue:     Number,
  participantCount: Number,
}
```

### Participant Schema (New)

```javascript
{
  campaign:    ObjectId → VotingCampaign,
  name:        String,
  photo:       String,
  bio:         String,
  voteCount:   Number (default: 0),
  order:       Number,                 // Display order
  status:      "Active" | "Disqualified",
}
```

### Vote Schema (Updated)

```javascript
{
  campaign:         ObjectId → VotingCampaign,
  participant:      ObjectId → Participant,
  voterIdentifier:  String,     // Hashed IP + fingerprint (for free vote limiting)
  voterPhone:       String,     // Optional: phone number for accountability
  type:             "free" | "boost" | "vip",
  amount:           Number,     // 1 for free, N for boost/vip
  totalCost:        Number,     // 0 for free, amount × boostPrice for boost
  paymentRef:       String,     // Payment gateway reference
  paymentStatus:    "pending" | "completed" | "failed",
  createdAt:        Date,
}
```

---

## 6. Revenue Model

```
Voter pays 600 UGX per boost vote
        │
        ▼
┌───────────────────────────────┐
│       Payment Gateway         │
│  (Mobile Money / Card)        │
└───────────┬───────────────────┘
            │
    ┌───────┴───────┐
    │               │
    ▼               ▼
  85%             15%
Campaign        Artistry360
Organizer       Platform Fee
(510 UGX)       (90 UGX)
```

> The commission percentage should be configurable by the Super Admin.

---

## 7. Page Structure Changes

### Current Pages (Keep)

```
/voting                          → Public campaign listing
/voting/:campaignId              → Campaign detail + voting
```

### New Pages Needed

```
# Public
/vote/:slug                      → Shareable campaign link (e.g., /vote/miss-tourism-2026)

# Organizer Dashboard (NEW section)
/organizer                       → Organizer dashboard home
/organizer/campaigns             → List of my campaigns
/organizer/campaigns/new         → Create new campaign
/organizer/campaigns/:id/edit    → Edit campaign + manage participants
/organizer/campaigns/:id/analytics → Vote analytics + revenue
/organizer/settings              → Account settings

# Super Admin (extend existing /admin)
/admin/organizers                → Manage organizer accounts (approve/reject)
/admin/campaigns                 → All platform campaigns (moderate)
/admin/revenue                   → Platform revenue dashboard
```

### Component Structure

```
src/Pages/
├── 8.Voting/                          ← Public voting (restructure)
│   ├── 1.VotingEventsList.jsx         ← All active campaigns (public)
│   ├── 2.VotingCampaignDetail.jsx     ← Campaign + participant grid + voting
│   ├── 3.PremiumVoteModal.jsx         ← Boost / VIP payment modal
│   └── 4.VoteSuccessOverlay.jsx       ← Confirmation after voting
│
├── 9.Organizer/                       ← NEW: Organizer dashboard
│   ├── _shared/
│   │   ├── OrganizerLayout.jsx        ← Sidebar + header (like AdminLayout)
│   │   └── OrganizerModal.jsx
│   ├── Home/
│   │   └── 1.OrganizerHome.jsx        ← Stats overview
│   ├── Campaigns/
│   │   ├── 1.MyCampaigns.jsx          ← List of my campaigns
│   │   ├── 2.CampaignForm.jsx         ← Create/edit campaign
│   │   ├── 3.ParticipantManager.jsx   ← Add/edit/remove participants
│   │   ├── 4.VotePricingConfig.jsx    ← Set boost price, VIP package
│   │   └── 5.CampaignAnalytics.jsx    ← Votes, revenue, leaderboard
│   └── Settings/
│       └── 1.OrganizerSettings.jsx
│
├── 0.Auth/
│   ├── 0.AuthPages/
│   │   ├── 1.loginPage.jsx            ← Updated: role-based redirect
│   │   ├── 2.signUp.jsx               ← Updated: organizer sign-up option
│   │   └── 4.OrganizerSignup.jsx      ← NEW: dedicated organizer registration
│   └── AdminDashboard/
│       ├── Organizers/                 ← NEW admin section
│       │   └── 1.ManageOrganizers.jsx  ← Approve/reject organizer accounts
│       ├── Revenue/                    ← NEW admin section
│       │   └── 1.RevenueDashboard.jsx  ← Platform-wide revenue
│       └── ...existing admin pages...
```

---

## 8. Payment Integration

### Recommended: Mobile Money (Uganda)

Since the target market is Uganda, integrate with:

| Provider                         | Supports                            | Integration               |
| -------------------------------- | ----------------------------------- | ------------------------- |
| **Flutterwave**                  | MTN MoMo, Airtel Money, Cards, Bank | REST API, well-documented |
| **Paystack**                     | MTN MoMo, Airtel Money, Cards       | REST API, good React SDK  |
| **DPO (formerly 3G Direct Pay)** | All East African mobile money       | Popular in Uganda         |

### Basic Payment Flow

```
Voter selects "Boost 10 Votes"
       │
       ▼
  Frontend shows payment modal
  (enters phone number for MoMo)
       │
       ▼
  POST /api/voting/campaigns/:id/payment
  { participantId, voteCount, phone }
       │
       ▼
  Backend creates payment request
  with Flutterwave/Paystack API
       │
       ▼
  Voter receives STK push on phone
  (confirms payment on their phone)
       │
       ▼
  Payment webhook hits backend
  POST /api/webhooks/payment-callback
       │
       ▼
  Backend verifies payment → adds votes
  → updates leaderboard → sends confirmation
```

---

## 9. Implementation Phases

### Phase 1: Foundation (Week 1-2)

- [ ] Update User model with roles
- [ ] Organizer registration + approval flow
- [ ] Organizer dashboard layout
- [ ] Campaign CRUD (create, edit, delete)
- [ ] Participant management (add, edit, remove, upload photos)

### Phase 2: Public Voting (Week 3-4)

- [ ] Restructure public voting pages
- [ ] Campaign detail page with participant cards
- [ ] Free vote system (1/day with IP tracking)
- [ ] Shareable slug-based URLs (`/vote/miss-tourism-2026`)
- [ ] Real-time vote count updates

### Phase 3: Payments (Week 5-6)

- [ ] Integrate Flutterwave or Paystack
- [ ] Boost vote purchase flow
- [ ] VIP voter package
- [ ] Payment verification webhooks
- [ ] Revenue split (organizer % vs platform %)

### Phase 4: Analytics & Admin (Week 7-8)

- [ ] Organizer analytics dashboard
- [ ] Super admin organizer management
- [ ] Platform revenue dashboard
- [ ] Campaign moderation tools
- [ ] Featured campaigns

### Phase 5: Polish (Week 9-10)

- [ ] Email notifications (campaign approved, vote received, payment confirmed)
- [ ] Social sharing (OG meta tags for campaign links)
- [ ] Mobile responsiveness audit
- [ ] Performance optimization
- [ ] Security audit + rate limiting

---

## 10. ✅ Finalized Client Decisions

All key decisions have been confirmed. These are locked for implementation.

---

### 1. Organizer Approval → **Manual Approval** ✅

> **Why manual is the right call:** It protects platform quality and prevents spam or inappropriate campaigns from going live. The trade-off is a small operational overhead for the Artistry360 admin.
> The admin gets an email notification on each new organizer registration and can approve/reject from the Admin Dashboard. Target review time: within 24–48 hours.

---

### 2. Commission Rate → **40% Artistry360 / 60% Organizer** ✅

> Revenue split on every paid vote purchase.
> Example: Voter pays **600 UGX** → Artistry360 takes **60 UGX** → Organizer receives **540 UGX**.
> The commission rate is configurable in the Super Admin settings panel.

---

### 3. Payment Provider → **PesaPal** ✅

> PesaPal supports MTN MoMo, Airtel Money, Visa, Mastercard, and bank transfers in Uganda.
> Integration uses PesaPal's REST API (IPN — Instant Payment Notification webhook) to confirm payments server-side.
> Docs: [developer.pesapal.com](https://developer.pesapal.com)

---

### 4. Free Vote Tracking → **Maximum Strictness** ✅

> Selected approach: **Phone Number Verification + Device Fingerprinting + IP Hashing**
>
> | Layer     | Method                             | Why                                                      |
> | --------- | ---------------------------------- | -------------------------------------------------------- |
> | Primary   | Phone OTP (sent via SMS)           | Ties each vote to a real SIM — hardest to abuse at scale |
> | Secondary | Device fingerprint (FingerprintJS) | Detects same device using different SIMs                 |
> | Tertiary  | Hashed IP address                  | Flags mass voting from same connection                   |
>
> All three checks must pass for a free vote to be accepted. A voter with a new SIM on the same device is flagged. This is the most fraud-resistant approach short of full account creation.

---

### 5. Campaign Limits → **3 Active Campaigns per Organizer** ✅

> **Recommended cap: 3 active campaigns simultaneously.**
> This prevents platform flooding while giving legitimate organizers room to manage concurrent events (e.g., preliminary round + final round).
> Super Admins can raise or lower this cap per organizer if needed.

---

### 6. Organizer Payouts → **At Campaign End** ✅

> Revenue is held by the platform and disbursed to organizers within **14 business days** after the campaign end date.
> Payout method: Bank transfer or Mobile Money (organizer provides details during onboarding).
> A payout history dashboard is visible to the organizer and the Super Admin.

---

### 7. Campaign Approval → **Admin Must Approve Before Going Live** ✅

> Organizers submit campaigns with status `"Pending Review"`. The campaign is invisible to the public until an admin approves it.
> Admin receives email notification on submission. Target review: within 48 hours.
> Organizer receives email on approval or rejection (with optional rejection reason).

---

## 11. Legal & Other Updates

### Terms & Conditions Pages Created

- `src/Pages/9.Legal/1.VotingTerms.jsx` → `/voting-terms`
- `src/Pages/9.Legal/2.UserAgreement.jsx` → `/user-agreement`

### Footer Updated

- Added **Legal** column linking to both policy pages
- Added **"Run a Campaign"** CTA button in footer (links to `/organizer/signup`)
- Added developer credit: **Developed by Charles Aroma**
- Added legal links in the copyright bar

---

> 📌 **Next Step:** Begin Phase 1 (Foundation) once the MERN backend is scaffolded. Start with User model role updates and the Organizer signup + approval flow.
