/* Organiser Help */
import { Mail, MessageCircle } from "lucide-react";

import PageHeader from "@/components/dashboard/PageHeader";
import { useOrganizerPage } from "@/OrganizerDashboard/lib/useOrganizerPage";

const QA = [
  ["How do I get my campaign live?", "Open the campaign, fill in Setup (title, description, banner, dates), add at least 2 participants with a photo each in Participants, then press Publish. It shows on theartistry360.com/voting straight away and voting opens on your start date."],
  ["Where do I manage participants?", "Open a campaign and choose Participants. You can add people one at a time or in bulk, edit their photos and details, and change ballot order. Participants with votes can't be removed, so results always add up."],
  ["Can I add participants after publishing?", "Yes. You can add participants, edit their photos and reorder them at any time. Someone who already has votes can't be removed, so the result always adds up."],
  ["Can I change the dates or prices?", "Dates can change until voting opens. Prices and VIP packages are agreed with The Artistry360 and fixed once voting opens, so every voter pays the same."],
  ["How do voters vote?", "Everyone gets one free vote a day by signing in with Google or Apple. They can buy more votes with MTN MoMo, Airtel Money or card, or buy a VIP package for extra daily votes."],
  ["How do I get more votes?", "Share the campaign link and QR code from Promote, and send each participant their poster: when participants share their own, votes come in fastest."],
  ["When and how am I paid?", "Your agreed share of completed payments is shown under Finances. Once voting ends, press Request payout and choose mobile money or a bank transfer. The team usually pays within 3 working days and marks it paid with the reference."],
  ["Who can see my campaign before it's published?", "Only you and The Artistry360 team. Drafts never show on the website."],
];

const TEAM_WHATSAPP = "https://wa.me/256702404098?text=" + encodeURIComponent("Hello, I need help with my voting campaign.");

/** Short answers to what organisers ask, and how to reach the team. */
export default function OrganizerHelp() {
  useOrganizerPage("Help");
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Help" description="Quick answers, and the team is a message away." />
      <div className="flex flex-col divide-y divide-white/8 rounded-3xl border border-white/8 bg-surface-card/60">
        {QA.map(([q, a]) => (
          <details key={q} className="group px-5 py-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-text-primary">
              {q}
              <span className="text-brand transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="pb-2 text-sm leading-relaxed text-text-secondary">{a}</p>
          </details>
        ))}
      </div>
      <div className="flex flex-col gap-3 rounded-3xl border border-brand/30 bg-brand/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-text-secondary"><strong className="text-text-primary">Still stuck?</strong> The Artistry360 team replies on WhatsApp during working hours.</p>
        <div className="flex flex-wrap gap-2">
          <a href={TEAM_WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm"><MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp</a>
          <a href="mailto:theartistry360@gmail.com?subject=Campaign%20Manager" className="btn btn-ghost btn-sm"><Mail className="h-4 w-4" aria-hidden="true" /> Email</a>
        </div>
      </div>
    </div>
  );
}
