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
export const CATEGORIES = ["All", "Acting", "Beauty", "Film", "Music"];

// ─── Helpers ───
export const daysLeft = (dateStr) => {
  const diff = new Date(dateStr) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

export const getTimeLeft = (dateStr) => {
  const diff = new Date(dateStr) - new Date();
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
  const diff = new Date(dateStr) - new Date();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Ends today";
  return `${days} ${days === 1 ? "day" : "days"} left`;
};
