/* Check-in Result */
// The big answer at the door: green to let them in, amber when used or for
// another event, red when not a ticket. Readable at arm's length.

import Button from "@/components/ui/Button";
import { formatDateTime } from "@/utils/format";
import { codeLabelOf } from "./codesModel";
import { LOOK } from "./checkInLook";


export default function CheckInResult({ answer, onNext, event = null }) {
  const look = LOOK[answer.result];
  const t = answer.ticket;
  // A code-only option: who the code was given to, so the door can ask for their school ID.
  const givenTo = t?.accessCode ? codeLabelOf(event, t.accessCode) : "";
  return (
    <div role="status" aria-live="assertive" className={`flex flex-col items-center gap-4 rounded-3xl border p-8 text-center ${look.box}`}>
      <look.Icon className={`h-20 w-20 ${look.text}`} aria-hidden="true" />
      <h2 className={`text-heading ${look.text}`}>{look.title}</h2>
      {t && (
        <dl className="flex flex-col gap-1 text-base text-text-primary">
          <dt className="sr-only">Ticket</dt>
          <dd className="font-mono text-lg font-bold tracking-wider">{t.code}</dd>
          <dt className="sr-only">Type</dt>
          <dd className="text-xl font-semibold">{t.typeName}</dd>
          {givenTo && (<><dt className="sr-only">Given to</dt><dd className="text-base font-semibold text-brand">Given to: {givenTo}</dd></>)}
          <dt className="sr-only">Buyer</dt>
          <dd className="text-text-secondary">{t.buyerName}{t.source === "complimentary" ? " · guest" : ""}</dd>
          {answer.result === "used" && t.usedAt && <dd className="mt-1 text-sm font-semibold text-warning">Checked in {formatDateTime(t.usedAt)}</dd>}
        </dl>
      )}
      {answer.result === "wrong_event" && <p className="text-sm text-text-secondary">This ticket is for <strong className="text-text-primary">{answer.eventTitle ?? "another event"}</strong>. It was not marked used.</p>}
      {answer.result === "invalid" && <p className="text-sm text-text-secondary">No ticket with that code, or it was cancelled. Check it and try again.</p>}
      <Button onClick={onNext} className="mt-2 w-full">Next ticket</Button>
    </div>
  );
}
