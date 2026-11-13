/* Voting Helpers */
import { BadgeCheck, ShieldCheck } from "lucide-react";
/* Voting Helpers */
// Pure display helpers for campaigns; no React, no data.

// Organizer Badge Config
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

// Category Filters

// Campaign time
// A campaign runs from its start date and time to its end date and time,
// Kampala time; without a time, from 00:00 on its start date to 23:59:59 on
// its end date. The services decide upcoming / live / ended with these, and
// every countdown counts to the same instant. Same rules as the server's
// services/voting/phase.mjs.
const KAMPALA = "+03:00";
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? "");
const isTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s ?? "");
export const campaignStartsAt = (date, time) => new Date(isDay(date) ? `${date}T${isTime(time) ? time : "00:00"}:00${KAMPALA}` : date);
export const campaignEndsAt = (date, time) => new Date(isDay(date) ? `${date}T${isTime(time) ? `${time}:00` : "23:59:59"}${KAMPALA}` : date);

/**
 * "upcoming", "ongoing" or "finished", from the dates and times (and an early close from the Studio).
 * @param {{ startDate: string, endDate: string, startTime?: string | null, endTime?: string | null, closedAt?: string | null }} campaign
 */
export const campaignPhase = ({ startDate, endDate, startTime, endTime, closedAt }, now = new Date()) => {
  if (closedAt && now >= new Date(closedAt)) return "finished";
  if (!startDate || !endDate) return "upcoming"; // a draft still waiting for its dates
  if (now < campaignStartsAt(startDate, startTime)) return "upcoming";
  return now >= campaignEndsAt(endDate, endTime) ? "finished" : "ongoing";
};

/** "From 00:00" / "At 23:59": the hint under a date field, from its time (or the default). */
export const opensAtLabel = (time) => (isTime(time) ? `At ${time}` : "From 00:00");
export const closesAtLabel = (time) => (isTime(time) ? `At ${time}` : "At 23:59");

// Helpers: each takes the end date and, if the campaign has one, its end time.
export const daysLeft = (dateStr, time) => {
  const diff = campaignEndsAt(dateStr, time) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

export const getTimeLeft = (dateStr, time) => {
  const diff = campaignEndsAt(dateStr, time) - new Date();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return `${days}d : ${hours}h : ${mins}m`;
};

/** 42350 → "42.4K", 1280000 → "1.3M": short counts for cards. */
/** A vote count as plain digits ("1346", not "1,346"): the client wants no thousands separators on vote counts. Money keeps its commas. */
export const formatVotes = (n) => String(Math.max(0, Math.trunc(Number(n) || 0)));

export const compactCount = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n ?? 0);

/** "12 days left", "1 day left", "Ends today", or "Ended". */
export const timeLeftLabel = (dateStr, time) => {
  const diff = campaignEndsAt(dateStr, time) - new Date();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Ends today";
  return `${days} ${days === 1 ? "day" : "days"} left`;
};
