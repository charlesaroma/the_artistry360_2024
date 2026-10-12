import { BadgeCheck, ShieldCheck } from "lucide-react";
/* Voting Helpers */
// Pure display helpers for campaigns; no React, no data.

// ─── Organizer Badge Config ───
export const BADGE_CONFIG = {
  official: {
    label: "Official",
    icon: ShieldCheck,
    color: "text-brand border-brand/40 bg-brand/10",
  },
  verified: {
    label: "Verified",
    icon: BadgeCheck,
    color: "text-info border-info/40 bg-info/10",
  },
};

// ─── Category Filters ───
/** What a campaign can be filed under (the Studio form and filters). */
export const VOTING_CATEGORIES = ["Acting", "Beauty", "Dance", "Film", "Music", "Pageant"];
export const CATEGORIES = ["All", ...VOTING_CATEGORIES];

// ─── Campaign time ───
// A campaign runs from 00:00 on its start date to 23:59:59 on its end date,
// Kampala time. The services decide upcoming / live / ended with these, and
// every countdown counts to the same instant.
const KAMPALA = "+03:00";
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? "");
export const campaignStartsAt = (date) => new Date(isDay(date) ? `${date}T00:00:00${KAMPALA}` : date);
export const campaignEndsAt = (date) => new Date(isDay(date) ? `${date}T23:59:59${KAMPALA}` : date);

/**
 * "upcoming", "ongoing" or "finished", from the dates (and an early close from the Studio).
 * @param {{ startDate: string, endDate: string, closedAt?: string | null }} campaign
 */
export const campaignPhase = ({ startDate, endDate, closedAt }, now = new Date()) => {
  if (closedAt && now >= new Date(closedAt)) return "finished";
  if (!startDate || !endDate) return "upcoming"; // a draft still waiting for its dates
  if (now < campaignStartsAt(startDate)) return "upcoming";
  return now > campaignEndsAt(endDate) ? "finished" : "ongoing";
};

// ─── Helpers ───
export const daysLeft = (dateStr) => {
  const diff = campaignEndsAt(dateStr) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

export const getTimeLeft = (dateStr) => {
  const diff = campaignEndsAt(dateStr) - new Date();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return `${days}d : ${hours}h : ${mins}m`;
};

/** 42350 → "42.4K", 1280000 → "1.3M": short counts for cards. */
export const compactCount = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n ?? 0);

/** "12 days left", "1 day left", "Ends today", or "Ended". */
export const timeLeftLabel = (dateStr) => {
  const diff = campaignEndsAt(dateStr) - new Date();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Ends today";
  return `${days} ${days === 1 ? "day" : "days"} left`;
};
