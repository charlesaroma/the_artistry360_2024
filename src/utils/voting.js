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
    color: "text-blue-400 border-blue-400/40 bg-blue-400/10",
  },
};

// ─── Category Filters ───
export const CATEGORIES = ["All", "Acting", "Beauty", "Theater", "Film", "Music"];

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
