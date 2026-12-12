/* Domain Types */

/**
 * The records the API serves, one type per resource. The streaming types are
 * written out because stream.theartistry360.com reads the same shapes; keep
 * them in step with that repo's store/tanstackStore/services/types.ts, which
 * is the superset (the optional fields below are ones the stream site reads
 * but the Studio cannot edit yet: series, trailers, captions, ratings). The rest are derived from
 * their fixtures for now; write each one out when its backend module lands,
 * since the fixture will be deleted then.
 */
import type { classesData } from "@/data/classes";
import type { adminSeed } from "@/data/admins";

import type { Id } from "./api/types";

/* Streaming (shared with the stream site) */

export type VideoStatus = "none" | "uploading" | "processing" | "ready" | "failed";
export type AccessTier = "free" | "subscription" | "ppv";
export type PublishStatus = "draft" | "scheduled" | "published" | "unpublished";

export interface Credit {
  name: string;
  role: string;
}

/** One person on the saved cast & crew list; a title's credits copy their name, so a later rename leaves old credits as they were. */
export interface Person {
  id: Id;
  name: string;
  kind: "cast" | "crew" | "both";
  /** A crew member's usual jobs (Director, Editor…); the first fills in the role when they're picked. */
  roles: string[];
}

export interface TitleVideo {
  status: VideoStatus;
  assetId?: string;
  duration?: number;
  width?: number;
  height?: number;
  fileName?: string;
  size?: number;
  error?: string;
}

export interface Caption {
  lang: string;
  label: string;
  src: string;
}

/** A title's trailer: its own upload, plus whether the hero may autoplay it. */
export interface TitleTrailer extends TitleVideo {
  playbackUrl: string;
  autoplay?: boolean;
}

export interface Episode {
  id: Id;
  number: number;
  title: string;
  synopsis: string;
  still: string;
  /** The episode's own upload: same states as a film's. */
  video: TitleVideo;
  playbackUrl: string;
  /** Subtitles for this episode, one file per language (the title's are for a film). */
  captions?: Caption[];
  /** Where the intro runs, for "Skip intro". Seconds. */
  intro?: { start: number; end: number } | null;
  /** Scheduled drop; empty means out as soon as the video is ready. */
  releaseAt?: string | null;
}

export interface Season {
  number: number;
  title: string;
  episodes: Episode[];
}

export interface Title {
  id: Id;
  title: string;
  /** A VideoType id. */
  type: string;
  /** A series has seasons of episodes, each with its own video; a film has one video. */
  format?: "film" | "series";
  seasons?: Season[];
  /** Uploaded like the main video; what the stream site's hero autoplays (muted). */
  trailer?: TitleTrailer;
  playbackUrl?: string;
  captions?: Caption[];
  ratings?: Record<"meh" | "like" | "love", number>;
  synopsis: string;
  description: string;
  categoryIds: Id[];
  language: string;
  ageRating: string;
  /** Content warnings shown with the rating (Violence, Language…). */
  advisories?: string[];
  releaseYear: number;
  cast: Credit[];
  crew: Credit[];
  poster: string;
  backdrop: string;
  video: TitleVideo;
  access: { tier: AccessTier; priceUGX: number; ppv?: PpvSchedule };
  publishStatus: PublishStatus;
  releaseAt: string | null;
  featured: boolean;
  views: number;
  updatedAt?: string;
}

export interface VideoType {
  id: Id;
  name: string;
  slug: string;
}

export type Category = VideoType;
export type Advisory = VideoType;

/**
 * Pay-per-view price over time. Before `premiereAt`: early access; for
 * `premiereDays` after it: premiere; then standard. The server decides the
 * price actually charged; `access.priceUGX` is the price right now.
 */
export interface PpvSchedule {
  premiereAt: string;
  earlyUGX: number;
  premiereUGX: number;
  standardUGX: number;
  premiereDays: number;
}

/** A way to bill a plan (Weekly, Monthly…). Edited in the Studio; a plan's `interval` is one of these ids. */
export interface BillingPeriod {
  id: Id;
  name: string;
  days: number;
  active: boolean;
}

export interface Plan {
  id: Id;
  name: string;
  priceUGX: number;
  /** A billing period id ("month", "quarter", "year", "week", or one added in the Studio). */
  interval: string;
  benefits: string[];
  active: boolean;
  highlight: boolean;
}

export interface Subscriber {
  id: Id;
  name: string;
  email: string;
  planId: Id;
  status: "active" | "past_due" | "cancelled";
  method: string;
  renewsAt: string;
}

export interface LiveClass {
  id: Id;
  title: string;
  instructor: string;
  startsAt: string;
  durationMinutes: number;
  tier: AccessTier;
  priceUGX: number;
  description: string;
  status: "scheduled" | "live" | "ended" | "cancelled";
  recordReplay: boolean;
  /** What a viewer could watch now: set by the video provider's webhook (live, then the recording). */
  watch?: "live" | "replay" | null;
  /** Studio only: its stream exists at the provider (made by the first Streaming Setup). */
  streamReady?: boolean;
  hasReplay?: boolean;
  wentLiveAt?: string | null;
  endedAt?: string | null;
}

/** The public /classes timetable: what's coming (and live now), and recent recordings. */
export interface ClassTimetable {
  upcoming: LiveClass[];
  replays: LiveClass[];
}

/** A link to watch a class now (HLS; a signed one expires after a few hours). */
export interface ClassPlayback {
  kind: "live" | "replay";
  url: string;
}

export interface Ingest {
  server: string;
  streamKey: string;
}

export interface HomeRow {
  id: string;
  label: string;
  /** `trending`, `continue`, `new`, `tier:<tier>`, `type:<id>` or `category:<id>`. */
  source: string;
  enabled: boolean;
}

export interface StreamSite {
  community: { enabled: boolean; heading: string; body: string; channelUrl: string; groupUrl: string };
  hero: { featuredIds: Id[]; autoplayTrailers?: boolean };
  rows: HomeRow[];
  announcement: { enabled: boolean; text: string; linkLabel: string; linkUrl: string };
}


export interface AdSettings {
  general: { enabled: boolean; frequencyCapPerHour: number };
  web: { adTagUrl: string; preroll: boolean; midrollEveryMinutes: number; skippableAfterSeconds: number };
  app: { admobAppIdAndroid: string; admobAppIdIos: string; videoUnitAndroid: string; videoUnitIos: string };
}

/* Everything else (from fixtures until the module is live) */

type Row<T extends readonly unknown[]> = T[number];

/** A news story or event. Published ones show on the home page's News & Events strip. */
export interface Article {
  id: Id;
  title: string;
  excerpt: string;
  content?: string;
  location?: string;
  category: string;
  date: string; // YYYY-MM-DD; an event's first day
  endDate?: string; // a multi-day event's last day
  image: string;
  status: "Published" | "Draft";
  /**
   * The ticket (TicketEvent id) people buy for this event. Optional: most articles are information only.
   * Sent and shown only when `eventTicketLink` is on (docs/20, "Linking a ticket to an event").
   */
  ticketEventId?: Id | null;
  /**
   * An https payment link for an Event paid outside the ticket system; the public page shows it as "Pay for
   * event" when the event has no ticket. Sent and shown only when `eventPaymentLink` is on (docs/20).
   */
  paymentUrl?: string | null;
}
/** A class year photo on /classes. Visible ones show, oldest class first. */
export interface ClassYear {
  id: Id;
  /** "2024". A year, kept as text so it sorts and shows as typed. */
  year: string;
  /** The link under the year, e.g. "Meet our alumni 2024"; it goes to /gallery. */
  linkText: string;
  image: string;
  status: "Visible" | "Hidden";
}

/** A gallery photo. Visible ones show on /gallery: "Alumni" in the slider, the rest in the grid. */
export interface GalleryItem {
  id: Id;
  title: string;
  category: string;
  image: string;
  status: "Visible" | "Hidden";
}

/* Voting: one campaign record the Studio edits and /voting reads */

/** Worked out from the dates, never stored: a campaign goes live and ends on time. */
export type CampaignPhase = "upcoming" | "ongoing" | "finished";

export interface Campaign {
  id: Id;
  title: string;
  description: string;
  startDate: string; // YYYY-MM-DD, Kampala time
  endDate: string;
  /** "18:30", Kampala; empty or null: opens at 00:00, closes at 23:59:59. */
  startTime?: string | null;
  endTime?: string | null;
  image: string;
  category: string;
  organizer: string;
  organizerBadge: "official" | "verified";
  /** Drafts are Studio-only; published ones show on /voting. */
  publishStatus: "draft" | "published";
  featured: boolean;
  votePriceUGX: number;
  vipPriceUGX: number;
  vipDailyVotes: number;
  vipTicketPerk: string;
  /**
   * Paid once per contestant, by anyone, to unlock that contestant's audition video for everyone
   * (docs/21). Set by the Studio per campaign, as schools charge different fees; null or 0: no fee, videos play freely.
   */
  registrationFeeUGX?: number | null;
  /** Set by hand only when the result was decided elsewhere; otherwise the top contestant wins. */
  winner?: string;
  /** Totals from before per-vote tracking (finished campaigns imported from the old system). */
  importedVotes: number;
  importedRevenueUGX: number;
  /** The organiser request this campaign was set up for. */
  requestId?: Id;
  /** Set when the Studio ends voting early; cleared to reopen. */
  closedAt?: string | null;
  /** The partner who runs it from /organizer; none for The Artistry360's own. */
  organizerId?: Id;
  /** The organiser's logo, shown on the campaign page. */
  logo?: string;
  /** What the winner gets, and how the campaign works (shown on its page). */
  prize?: string;
  rules?: string;
  /** Taken off /voting by an admin; the organiser sees why and can't republish. */
  takenDown?: { at: string; reason: string } | null;
}

export interface Contestant {
  id: Id;
  campaignId: Id;
  fullName: string;
  number: number;
  photo: string;
  bio: string;
  /** Votes carried over from before per-vote tracking; new votes add to it. */
  votes: number;
  /** Studio only: the audition video's YouTube link (usually unlisted). Never sent to /voting (docs/21). */
  auditionUrl?: string;
  /** Studio only: when the registration fee was paid for this contestant; null while unpaid. */
  registrationPaidAt?: string | null;
}

/**
 * A contestant's audition video as /voting sees it. `locked` while the campaign's registration fee is unpaid:
 * the server then leaves out `videoId`, so the page itself never holds the video.
 */
export interface Audition {
  locked: boolean;
  /** The YouTube video id; only once unlocked. */
  videoId?: string;
}

/** A payment: bought votes or a VIP package. Revenue counts the completed ones. */
export interface VoteOrder {
  id: Id;
  /** Our merchant reference, quoted to PesaPal and to the payer. */
  reference: string;
  campaignId: Id;
  participantId?: Id;
  /** "registration": a contestant's registration fee (docs/21); it carries no votes. */
  kind: "votes" | "vip" | "registration";
  votes: number;
  amountUGX: number;
  /** Charges paid on top (PesaPal and system maintenance), and the total; missing on older payments. */
  chargesUGX?: number;
  totalUGX?: number;
  /** As PesaPal reports it: MTN MoMo, Airtel Money, Visa card… */
  method: string;
  /** Set by PesaPal's word (its IPN, or the server's check when the payer returns): votes are added only once completed, and taken back if reversed. */
  /** "abandoned": closed unpaid after 3 hours, the payer never finished (the Studio's lists only). */
  status: "completed" | "pending" | "failed" | "reversed" | "abandoned";
  /** Why it's in that state, for the Studio's lists (PesaPal's words where it gave them). */
  reason?: string;
  createdAt: string;
}

/**
 * A streaming payment: a new subscription, a renewal or a pay-per-view title.
 * Web payments come from PesaPal's IPN; app payments from Apple / Google.
 */
export interface StreamPayment {
  id: Id;
  reference: string;
  kind: "subscription" | "renewal" | "ppv";
  payerName: string;
  payerEmail: string;
  planId?: Id;
  titleId?: Id;
  amountUGX: number;
  /** Charges paid on top (PesaPal and system maintenance), and the total; missing on older payments. */
  chargesUGX?: number;
  totalUGX?: number;
  /** MTN MoMo, Airtel Money, Visa card, App Store, Google Play… */
  method: string;
  status: "completed" | "pending" | "failed" | "abandoned";
  /** Why it's in that state (PesaPal's words where it gave them). */
  reason?: string;
  createdAt: string;
}

/** A payment as Studio › Streaming › Transactions lists it. */
export interface StreamPaymentRow extends StreamPayment {
  /** The plan's or the title's name. */
  itemName: string;
}

/** A payment as Studio › Voting › Transactions lists it. */
export interface VoteOrderRow extends VoteOrder {
  campaignTitle: string;
  contestantName: string;
}

/** What /voting reads: a published campaign with its computed figures. */
export interface PublicCampaign extends Campaign {
  status: CampaignPhase;
  totalVotes: number;
  participants: number;
}

/** A contestant on the leaderboard, with every vote counted, and their audition video (null: none). */
export type Participant = Omit<Contestant, "auditionUrl" | "registrationPaidAt"> & { audition?: Audition | null };

/** What the Studio reads: every campaign, with revenue split by source. */
export interface StudioCampaign extends PublicCampaign {
  revenueUGX: number;
  revenueFromVotesUGX: number;
  revenueFromVipUGX: number;
  /** Registration fees (docs/21); The Artistry360's own, not shared with organisers. Missing until the server has them. */
  revenueFromRegistrationUGX?: number;
  orders: number;
  vipVoters: number;
}

export interface VotingStats {
  totalVotes: number;
  contestants: number;
  revenueUGX: number;
  live: number;
  upcoming: number;
  ended: number;
  drafts: number;
  /** Live campaigns that close within 48 hours. */
  endingSoon: number;
  /** Payments still waiting for PesaPal's confirmation. */
  pendingPayments: number;
}

/** A message from the public contact form. */
export interface Enquiry {
  id: Id;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
  read: boolean;
  /** Replies emailed from the Studio, oldest first. */
  replies?: EnquiryReply[];
}

export interface EnquiryReply {
  message: string;
  byName: string;
  sentAt: string;
}

/** Editable dropdown lists for Studio forms (data/optionLists.js). */
export interface OptionLists {
  languages: string[];
  bases: string[];
  disciplineGroups: { label: string; roles: string[] }[];
  newsCategories: string[];
  galleryCategories: string[];
  votingCategories: string[];
}
/** The flat lists, plus "disciplines" (added to the "Other" group). */
export type OptionListKey = Exclude<keyof OptionLists, "disciplineGroups"> | "disciplines";

/* Organiser requests: the public "Run a campaign" form, reviewed in the Studio */
export interface OrganiserRequest {
  id: Id;
  orgName: string;
  contactName: string;
  email: string;
  phone: string;
  campaignType: string;
  campaignName: string;
  contestants: string;
  start: string;
  description: string;
  status: "pending" | "approved" | "declined";
  submittedAt: string;
  /** The Studio campaign made from an approved request. */
  campaignId?: Id;
}

/* Talent: one list. The Studio sees every field; the public site only the
   allowlist in profilesApi (never lastName, phone or email). */
export type Availability = "available" | "on-project" | "unavailable";
export interface TalentProject {
  id: Id | number;
  title: string;
  description: string;
  image: string;
}
export interface Talent {
  id: string; // URL slug, "t-001"
  talentId: string; // public reference, "T-001"
  firstName: string;
  lastName: string; // private
  primaryRole: string;
  otherRoles: string[];
  skills: string[];
  experience: string;
  base: string;
  languages: string[];
  availability: Availability;
  published: boolean;
  phone: string; // private
  email: string; // private
  shortBio: string;
  profileImg: string;
  headerImage: string;
  /** Extra photos (different poses), shown in the profile's scrolling strip; at most 8. Optional until the API has it. */
  photos?: string[];
  projects: TalentProject[];
}
/** What the Studio sends; the server assigns id and talentId. */
export type TalentInput = Omit<Talent, "id" | "talentId" | "projects"> & { projects?: TalentProject[] };
export type Classes = typeof classesData;
/** What /gallery reads, built from the Studio's visible photos. */
export interface PublicGallery {
  alumniImages: { id: Id; name: string; image: string }[];
  talentImages: { id: Id; title: string; category: string; image: string }[];
  /** "All" first, then the grid's categories that have photos. */
  categories: string[];
}
export type AdminUser = Omit<Row<typeof adminSeed>, "password">;

/* Talent bookings: a guest's request for one or more talents (by talent ID) */
export type BookingStatus = "new" | "contacted" | "confirmed" | "declined";

export interface BookingRequest {
  /** Public talent IDs (e.g. "T-001"); names stay private. */
  talentIds: string[];
  name: string;
  email: string;
  phone: string;
  organisation: string;
  projectType: string;
  dates: string;
  message: string;
}

/** How it went for one talent on a request (a request may ask for several). */
export type TalentOutcome = "pending" | "confirmed" | "unavailable" | "declined";

/** One line of a booking's history: received, a status change, a reply, a note. */
export interface BookingActivity {
  at: string;
  kind: "received" | "status" | "reply" | "note" | "talent";
  text: string;
  /** The staff member, for anything done in the Studio. */
  by?: string;
}

export interface Booking extends BookingRequest {
  id: Id;
  /** What the guest is told and quotes back: "BK-1042". */
  reference: string;
  status: BookingStatus;
  /** Per talent ID; missing means pending. */
  talentOutcomes?: Record<string, TalentOutcome>;
  activity?: BookingActivity[];
  createdAt: string;
}

/** A partner who runs campaigns from /organizer. Admins create them; the invite sets the password. */
export interface Organizer {
  id: Id;
  orgName: string;
  contactName: string;
  email: string;
  phone: string;
  status: "invited" | "active" | "disabled";
  /** Their share of their campaigns' revenue, set by an admin. */
  sharePercent: number;
  logo: string;
  invite: { token: string; expiresAt: string; usedAt: string | null } | null;
  createdAt: string;
}

/** The signed-in organiser (realm: organizer). */
export interface OrganizerUser {
  id: Id;
  orgName: string;
  contactName: string;
  email: string;
  role: "organizer";
}

/** An organiser's request to be paid their share of an ended campaign. */
export interface PayoutRequest {
  id: Id;
  organizerId: Id;
  campaignId: Id;
  amountUGX: number;
  method: string;
  accountName: string;
  accountNumber: string;
  status: "requested" | "paid";
  requestedAt: string;
  paidAt?: string;
  reference?: string;
}

export interface MemberUser {
  id: Id;
  email: string;
  name?: string;
  /** How a voter signed in, for the "Voting as" line. */
  provider?: "google" | "apple";
  role: "member";
}

/* Monologues: a talent's showcase clips (a YouTube link or a Studio upload) */
export type MonologueSource = "youtube" | "upload";
export interface Monologue {
  id: Id;
  talentId: string;
  title: string;
  source: MonologueSource;
  /** YouTube: the watch/share link. Upload: the playback URL (https). */
  url: string;
  /** Seconds, when known. */
  duration?: number;
  createdAt: string;
}

/* Tickets: an event's tickets sold on the main site (docs/20-ticketing-backend-handoff.md) */
export type TicketEventStatus = "Draft" | "On sale" | "Closed";

/**
 * A code that unlocks a restricted ticket type (docs/20 §13): given to a school or club, good for `maxUses`
 * tickets. Studio shape only: the public ticket data never carries codes. `used` is filled by the server.
 */
export interface TicketAccessCode {
  id: Id;
  code: string;
  /** Who it was given to ("Namirembe High School"), for the Studio's list. */
  label: string;
  maxUses: number;
  used?: number;
}

/** One kind of ticket for an event ("Regular", "VIP"). `sold` is filled by the server. */
export interface TicketType {
  id: Id;
  name: string;
  priceUGX: number;
  /** Capacity for this type. */
  seats: number;
  /** What this type includes ("Front rows, meet-and-greet"); shown under its name. Optional. */
  perk?: string;
  /** Sales window, e.g. an early-bird price: buyers can pick this type only between these (ISO). Optional. */
  onSaleFrom?: string | null;
  onSaleUntil?: string | null;
  sold?: number;
  /** Only people with an access code can buy it (winners, club members). Sent only when `eventTicketCodes` is on. */
  restricted?: boolean;
  accessCodes?: TicketAccessCode[];
}

/**
 * A question asked once per order at checkout: a free-text answer ("Name for
 * the certificate") or a choice from a list ("Meal: Vegetarian / Halal / Any").
 */
export interface TicketQuestion {
  id: Id;
  label: string;
  /** `agree` is a tick (the answer is "Yes"; when required it must be ticked), e.g. a guardian's consent. */
  kind: "text" | "choice" | "agree";
  /** The choices, for `kind: "choice"` (2 to 10). */
  options?: string[];
  required: boolean;
}

/** What the Studio edits: a ticket the admin posts, with its image and what it is for. */
export interface TicketEvent {
  id: Id;
  title: string;
  /** What the ticket is for, shown on the ticket page. */
  description: string;
  image: string;
  startsAt: string | null;
  /** When it ends, for something over several days (a camp). Optional; sent only when `ticketEndsAt` is on (docs/20 §14). */
  endsAt?: string | null;
  venue: string;
  /** Who runs the event, shown on the ticket page, the tickets and the receipt. Empty means The Artistry360. */
  organizer?: string;
  /** What kind of event (from the Studio's list, or "Other"): a label on the cards. */
  category?: string;
  /** Most tickets one order may hold for this event (1 to 20); empty means 10. */
  maxPerOrder?: number;
  /** The event's own terms, refund rules and house rules; empty shows the standard ones. */
  terms?: string;
  status: TicketEventStatus;
  types: TicketType[];
  /** Extra details asked at checkout; the answers come back on each sale. */
  questions?: TicketQuestion[];
  createdAt?: string;
}

/** What the public ticket page gets: seats left instead of capacity. */
export interface PublicTicketType {
  id: Id;
  name: string;
  priceUGX: number;
  perk?: string;
  seatsLeft: number;
  soldOut: boolean;
  /** `upcoming` before `onSaleFrom`, `ended` after `onSaleUntil`; only `open` can be bought. */
  window: "open" | "upcoming" | "ended";
  /** Needs an access code: shown locked until the buyer enters one. The codes themselves are never sent. */
  locked?: boolean;
  onSaleFrom?: string | null;
  onSaleUntil?: string | null;
}
export interface PublicTicketEvent {
  id: Id;
  title: string;
  description: string;
  image: string;
  startsAt: string | null;
  endsAt?: string | null;
  venue: string;
  organizer?: string;
  category?: string;
  maxPerOrder?: number;
  terms?: string;
  status: Exclude<TicketEventStatus, "Draft">;
  types: PublicTicketType[];
  questions?: TicketQuestion[];
  soldOut: boolean;
  fromUGX: number;
}

export interface TicketBuyer {
  name: string;
  email: string;
  phone: string;
}

/** A ticket a buyer holds: its code is what the door scans. */
export interface IssuedTicket {
  code: string;
  typeId: Id;
  typeName: string;
}

/** One sold ticket, as the Studio's sales list and check-in see it. */
export interface TicketSale {
  /** The ticket code. */
  id: Id;
  code: string;
  eventId: Id;
  typeId: Id;
  typeName: string;
  buyerName: string;
  email: string;
  phone: string;
  amountUGX: number;
  paidAt: string;
  orderRef: string;
  status: "valid" | "used" | "void";
  usedAt: string | null;
  /** `purchase` through PesaPal; `complimentary` issued by Studio staff (a guest, cast, press), amount 0. */
  source?: "purchase" | "complimentary";
  /** Why a complimentary ticket was issued, and who by (the server fills `issuedBy` from the session). */
  note?: string;
  issuedBy?: string;
  /** The buyer's answers to the event's questions, keyed by question id. */
  answers?: Record<string, string>;
  /** The access code the order used, for a restricted type. */
  accessCode?: string | null;
  /** The last tickets email for this order: null on tickets from before it was recorded. "sent" is the provider taking it, not the inbox. */
  emailStatus?: "sending" | "sent" | "failed" | null;
  emailedAt?: string | null;
  /** Why the last send failed. */
  emailError?: string | null;
}

/** One line of the door's offline guest list: just what is needed to let someone in. */
export interface GuestListEntry {
  code: string;
  typeName: string;
  buyerName: string;
  status: "valid" | "used";
}

/** A check-in made offline, replayed when the connection returns. `at` is when it happened on the phone. */
export interface OfflineCheckIn {
  code: string;
  at: string;
}
export interface SyncResult {
  code: string;
  result: "valid" | "used" | "invalid";
}

/** `wrong_event`: a real ticket, but for another event than the door is checking. */
export interface CheckInResult {
  result: "valid" | "used" | "invalid" | "wrong_event";
  ticket?: TicketSale;
  /** The title of the event the ticket is really for (with `wrong_event`). */
  eventTitle?: string;
}

export interface IssueTicketsInput {
  typeId: Id;
  qty: number;
  name: string;
  email?: string;
  phone?: string;
  note: string;
}
