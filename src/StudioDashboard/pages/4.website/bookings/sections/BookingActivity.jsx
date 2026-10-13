/* Booking Activity */
import { useState } from "react";

import { formatReceived } from "./bookingStatus";

const DOT = { received: "bg-brand", status: "bg-info", reply: "bg-success", talent: "bg-warning", note: "bg-text-muted" };

/**
 * The request's history, newest first: received, replies, status and
 * per-talent changes (logged on their own) and staff notes (who called,
 * what was agreed).
 */
export default function BookingActivity({ activity = [], busy, onNote }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const add = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setError("");
    try {
      await onNote(text);
      setText("");
    } catch (err) {
      setError(err.message || "The note didn't save. Try again.");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={add} className="flex flex-col gap-2">
        <label htmlFor="booking-note" className="sr-only">Add a note</label>
        <textarea
          id="booking-note"
          rows={2}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a note: who you spoke to, what was agreed…"
          className="input resize-y"
        />
        <span className="flex items-center justify-between gap-3">
          {error ? <span role="alert" className="text-xs font-semibold text-danger">{error}</span> : <span />}
          <button type="submit" disabled={busy || !text.trim()} className="btn btn-primary min-h-10 px-4">Add note</button>
        </span>
      </form>
      <ol className="flex flex-col gap-3 border-l border-border-default pl-4">
        {[...activity].reverse().map((a, i) => (
          <li key={`${a.at}-${i}`} className="relative">
            <span className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ${DOT[a.kind] ?? "bg-text-muted"}`} aria-hidden="true" />
            <p className={a.kind === "note" ? "whitespace-pre-line text-sm text-text-primary" : "text-sm text-text-secondary"}>{a.text}</p>
            <p className="text-xs text-text-muted">{formatReceived(a.at)}{a.by ? ` · ${a.by}` : ""}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
