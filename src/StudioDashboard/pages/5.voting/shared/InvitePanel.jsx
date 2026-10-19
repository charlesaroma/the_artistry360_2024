/* Invite Panel */
// The organiser's invite link, to send by WhatsApp, email or copy. It opens
// /organizer/invite/:token, works once and expires after 7 days. Live, the
// server also emails it.
import { useState } from "react";
import { Check, Copy, Mail, MessageCircle } from "lucide-react";

import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

export default function InvitePanel({ invite, onClose, children }) {
  const [copied, setCopied] = useState(false);
  if (!invite) return null;
  const { organizer, token } = invite;
  const link = `${window.location.origin}/organizer/invite/${token}`;
  const text = `Hello ${organizer.contactName.split(" ")[0]}, your voting campaign with The Artistry360 is set up. Open this link to set your password and add your contestants (it works for 7 days): ${link}`;
  const copy = async () => {
    await navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const phone = organizer.phone?.replace(/[^\d]/g, "");

  return (
    <Modal isOpen onClose={onClose} title={`Invite ${organizer.orgName}`} size="sm">
      <div className="flex flex-col gap-4">
        {children}
        <p className="text-sm text-text-secondary">Send this link to <strong className="text-text-primary">{organizer.contactName}</strong> ({organizer.email}). It sets their password and opens their organiser dashboard. It works once, for 7 days.</p>
        <p className="break-all rounded-xl border border-border-subtle bg-surface-primary px-3 py-2 font-mono text-xs text-text-primary">{link}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <Button variant="ghost" onClick={copy} className="btn-sm">{copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} {copied ? "Copied" : "Copy"}</Button>
          {phone && <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp</a>}
          <a href={`mailto:${organizer.email}?subject=${encodeURIComponent("Your organiser dashboard on The Artistry360")}&body=${encodeURIComponent(text)}`} className="btn btn-ghost btn-sm"><Mail className="h-4 w-4" aria-hidden="true" /> Email</a>
        </div>
      </div>
    </Modal>
  );
}
