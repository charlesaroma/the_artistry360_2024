/* Notification Types */
// How each kind of notification the server sends looks: a short plural label for the filter and a tinted icon.
// A kind we have not met (the server may add some) gets the neutral bell, so nothing is ever blank.
import { Bell, CalendarCheck, HandCoins, Handshake, Mail, Wrench } from "lucide-react";

export const TYPES = {
  enquiry: { label: "Messages", icon: Mail, tone: "bg-info/10 text-info" },
  booking: { label: "Bookings", icon: CalendarCheck, tone: "bg-brand/10 text-brand" },
  "organiser-request": { label: "Requests", icon: Handshake, tone: "bg-warning/10 text-warning" },
  payout: { label: "Payouts", icon: HandCoins, tone: "bg-success/10 text-success" },
  maintenance: { label: "Maintenance", icon: Wrench, tone: "bg-white/5 text-text-secondary" },
};

export const FALLBACK = { label: "Other", icon: Bell, tone: "bg-white/5 text-text-secondary" };

export const typeOf = (event) => TYPES[event] ?? FALLBACK;
