/* Enquiry Reply Dialog */
// One enquiry in full, the replies already sent, and a box to write the next.
// Sending emails it from the team's address (a copy goes to the team's
// mailbox, where the person's answer will land) and marks the enquiry read.
// Roles that can't reply see the message and the replies only.
import { useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { ENQUIRY_REPLIERS } from "@/StudioDashboard/lib/roles";
import { useAuth } from "@/store/context/AuthContext";
import { useEnquiryReply } from "@/store/tanstackStore/queries/admin";
import { formatDateTime } from "@/utils/format";

export default function EnquiryReplyDialog({ enquiry, onClose }) {
  const { admin } = useAuth();
  const canReply = ENQUIRY_REPLIERS.includes(admin?.role);
  const reply = useEnquiryReply();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const replies = enquiry.replies ?? [];

  const send = async (e) => {
    e.preventDefault();
    if (message.trim().length < 2) return setError("Write your reply.");
    setError("");
    try {
      await reply.mutateAsync({ id: enquiry.id, message: message.trim(), byName: admin?.name });
      onClose();
    } catch (err) {
      setError(err.message || "The reply couldn't be sent. Try again in a minute.");
    }
  };

  return (
    // Can't be dismissed mid-send, so nobody wonders whether it went.
    <Modal isOpen onClose={onClose} title={enquiry.subject} size="md" dismissable={!reply.isPending}>
      <div className="flex flex-col gap-5">
        <div className="rounded-2xl border border-border-subtle p-4">
          <p className="text-sm font-semibold text-text-primary">{enquiry.name}</p>
          <p className="text-xs text-text-muted">{enquiry.email} · {formatDateTime(enquiry.receivedAt)}</p>
          <p className="mt-3 whitespace-pre-line text-sm text-text-secondary">{enquiry.message}</p>
        </div>

        {replies.length > 0 && (
          <ul className="flex flex-col gap-3" aria-label="Replies sent">
            {replies.map((r) => (
              <li key={r.sentAt} className="rounded-2xl border border-brand/20 bg-brand/5 p-4">
                <p className="text-xs text-text-muted">Replied by <span className="font-semibold text-text-primary">{r.byName}</span> · {formatDateTime(r.sentAt)}</p>
                <p className="mt-2 whitespace-pre-line text-sm text-text-secondary">{r.message}</p>
              </li>
            ))}
          </ul>
        )}

        {canReply ? (
          <form onSubmit={send} noValidate className="flex flex-col gap-4">
            <Field
              as="textarea"
              label={replies.length ? "Reply again" : "Your reply"}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              error={error}
              maxLength={5000}
              autoFocus
              hint={`Goes to ${enquiry.email} from info@theartistry360.com, with their message quoted below. Their answer comes to the info@ mailbox.`}
            />
            <Button type="submit" loading={reply.isPending} className="w-full">Send reply</Button>
          </form>
        ) : (
          <p className="text-xs text-text-muted">Only a Content Manager or Super Admin can reply to enquiries.</p>
        )}
      </div>
    </Modal>
  );
}
