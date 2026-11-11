/* VIP Passes */
// Every VIP pass in the campaign and how far its automatic daily votes have
// got: who they go to, the day it's on, the votes given so far (the payment's
// instant votes included) and when the next arrive. History shows that
// voter's votes in the list below. Super Admins and Moderators (who see who
// the voters are) can also email a voter their pass, with a note, or copy
// its details to send another way.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, History, Mail } from "lucide-react";

import { campaignQueries, useEmailVipPass } from "@/store/tanstackStore/queries/admin";
import { paidAt } from "@/components/dashboard/payments/paymentFields";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";

const STATE = {
  active: { label: "Active", tone: "bg-amber-400/15 text-amber-300" },
  finished: { label: "Finished", tone: "bg-white/10 text-text-secondary" },
  revoked: { label: "Revoked", tone: "bg-danger/15 text-danger" },
  waiting: { label: "Setting up", tone: "bg-white/10 text-text-muted" },
};

const voterText = (v) => [v.name, v.email].filter(Boolean).join(" · ") || `Voter ${v.voterRef}`;
const PROVIDER = { google: "Google", apple: "Apple" };
const action = "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-brand hover:bg-white/5";

/** The pass as a message to paste into WhatsApp or an SMS. */
const detailsText = (pass, campaign) =>
  [
    `You're a VIP voter in ${campaign?.title ?? "this campaign"}.`,
    pass.state === "active"
      ? `${pass.dailyVotes} votes go to ${pass.contestantName ?? "your contestant"} automatically every day until voting closes${pass.nextCreditAt ? ` (next: ${paidAt(pass.nextCreditAt)})` : ""}. You don't need to come back and vote.`
      : `Voting has closed: ${pass.votesGiven ?? 0} votes were given.`,
    pass.ticketCode && `Your VIP ticket code: ${pass.ticketCode}. Show it at the event.`,
    `To see your VIP pass, sign in at ${window.location.origin}/voting/${campaign?.id ?? ""} with your ${PROVIDER[pass.voter.signsInWith] ?? "Google or Apple"} account${pass.voter.email ? ` ${pass.voter.email}` : ""}.`,
  ]
    .filter(Boolean)
    .join("\n");

function CopyDetails({ pass, campaign }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    await navigator.clipboard?.writeText(detailsText(pass, campaign)).catch(() => {});
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };
  return (
    <button type="button" onClick={copy} className={action}>
      {done ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} {done ? "Copied" : "Copy"}
    </button>
  );
}

/** Email the voter their pass, with an optional note from the team above it. */
function EmailDialog({ pass, onClose }) {
  const [note, setNote] = useState("");
  const send = useEmailVipPass();
  const submit = (e) => {
    e.preventDefault();
    send.mutate({ passId: pass.id, note: note.trim() || undefined }, { onSuccess: onClose });
  };
  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Email VIP pass"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="vip-email" loading={send.isPending}>Send email</Button>
        </>
      }
    >
      <form id="vip-email" onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-sm text-text-secondary">
          To <strong className="text-text-primary">{pass.voter.email || `Voter ${pass.voter.voterRef}`}</strong>: their daily votes and who they go to, their VIP ticket code, and the account to sign in with.
        </p>
        <Field
          label="Note from the team (optional)"
          as="textarea"
          maxLength={1000}
          hint="Shown above their pass, e.g. event details or a thank you."
          input={{ value: note, onChange: (e) => setNote(e.target.value) }}
        />
      </form>
    </Modal>
  );
}

export default function VipPasses({ campaignId, campaign, onHistory }) {
  const { data, isLoading } = useQuery(campaignQueries.vipPasses(campaignId));
  const [emailing, setEmailing] = useState(null);
  const passes = data?.items ?? [];
  const identities = Boolean(data?.identities);
  if (isLoading || !passes.length) return null;
  const active = passes.filter((p) => p.state === "active").length;

  return (
    <>
      <div className="mb-3 mt-8 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-widest text-text-primary">VIP passes</h2>
        <p className="text-xs text-text-muted">
          {passes.length} pass{passes.length === 1 ? "" : "es"} · {active} still giving votes · each gives its daily votes automatically every 24 hours until voting closes
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border-subtle">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-surface-card text-left text-xs uppercase tracking-widest text-text-muted">
            <tr>
              <th className="px-4 py-3">Voter</th>
              <th className="px-4 py-3">Votes go to</th>
              <th className="px-4 py-3 text-right">Day</th>
              <th className="px-4 py-3 text-right">Votes given</th>
              <th className="px-4 py-3">Next votes</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {passes.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <span className="block text-text-primary">{voterText(p.voter)}</span>
                  <span className="font-mono text-xs text-text-muted">
                    Voter {p.voter.voterRef} · since {paidAt(p.since)}
                    {p.voter.signsInWith && ` · ${PROVIDER[p.voter.signsInWith]}`}
                  </span>
                  {p.ticketCode && <span className="block font-mono text-xs text-amber-300">Ticket {p.ticketCode}</span>}
                </td>
                <td className="px-4 py-3 text-text-primary">
                  {p.contestantName ? (
                    <>
                      {p.contestantNumber !== null && <span className="mr-2 text-text-muted">No. {p.contestantNumber}</span>}
                      {p.contestantName}
                    </>
                  ) : (
                    <span className="text-text-muted">Not chosen</span>
                  )}
                  <span className="block text-xs text-text-muted">{p.dailyVotes} a day</span>
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-text-secondary">{p.day ?? "–"}</td>
                <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-text-primary">{p.votesGiven?.toLocaleString() ?? "–"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-text-secondary">{p.nextCreditAt ? paidAt(p.nextCreditAt) : "–"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATE[p.state].tone}`}>{STATE[p.state].label}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-flex flex-wrap justify-end gap-1">
                    {identities && p.state !== "revoked" && (
                      <>
                        <button type="button" onClick={() => setEmailing(p)} disabled={!p.voter.email} className={`${action} disabled:cursor-not-allowed disabled:opacity-40`}>
                          <Mail className="h-4 w-4" aria-hidden="true" /> Email
                        </button>
                        <CopyDetails pass={p} campaign={campaign} />
                      </>
                    )}
                    <button type="button" onClick={() => onHistory(p)} className={action}>
                      <History className="h-4 w-4" aria-hidden="true" /> History
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!identities && <p className="mt-2 text-xs text-text-muted">Emailing a voter their pass, and their ticket codes, are for Super Admins and Moderators.</p>}
      {emailing && <EmailDialog pass={emailing} onClose={() => setEmailing(null)} />}
    </>
  );
}
