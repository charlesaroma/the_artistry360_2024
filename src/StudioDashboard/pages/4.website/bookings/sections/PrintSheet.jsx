/* Bookings Print Sheet */
import { useEffect } from "react";
import { createPortal } from "react-dom";

import { formatReceived, statusOf, talentLabel } from "./bookingStatus";

/**
 * A plain black-on-white sheet of the chosen requests, rendered only for
 * printing: the browser's print dialog saves it as a PDF. Print CSS in
 * index.css (.print-sheet) hides the app while it prints. No PDF library,
 * and the data never leaves the browser.
 */
export default function PrintSheet({ title = "Booking requests", rows, names, onDone }) {
  useEffect(() => {
    const done = () => onDone();
    window.addEventListener("afterprint", done);
    const t = setTimeout(() => window.print(), 50);
    return () => {
      clearTimeout(t);
      window.removeEventListener("afterprint", done);
    };
  }, [onDone]);

  return createPortal(
    <div className="print-sheet" aria-hidden="true">
      <h1>{title}</h1>
      <p className="print-meta">The Artistry360 · {rows.length} {rows.length === 1 ? "request" : "requests"} · printed {formatReceived(new Date().toISOString())} · Confidential: contains contact details</p>
      {rows.map((b) => (
        <article key={b.id}>
          <h2>{b.name}{b.organisation ? ` · ${b.organisation}` : ""} <span>{statusOf(b.status).label}</span></h2>
          <table>
            <tbody>
              <tr><th>Contact</th><td>{[b.email, b.phone].filter(Boolean).join(" · ")}</td></tr>
              <tr><th>Talent</th><td>{b.talentIds.map((id) => `${talentLabel([id], names)}: ${b.talentOutcomes?.[id] ?? "pending"}`).join(", ")}</td></tr>
              <tr><th>Project</th><td>{b.projectType}{b.dates ? ` · ${b.dates}` : ""}</td></tr>
              <tr><th>Message</th><td>{b.message}</td></tr>
              <tr><th>Received</th><td>{formatReceived(b.createdAt)} · {b.reference}</td></tr>
            </tbody>
          </table>
        </article>
      ))}
    </div>,
    document.body,
  );
}
