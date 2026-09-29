/* Privacy Policy */
import { NavLink } from "react-router-dom";
import { FileWarning, Mail } from "lucide-react";

import { COMPANY, LEGAL_DRAFT } from "./content/company";
import privacy from "./content/privacy";
import Blocks from "./sections/Blocks";

// The same policy as stream.theartistry360.com/legal/privacy: one company,
// one set of member accounts. Keep ./content/privacy.js identical in both.
const OTHER = [
  { to: "/user-agreement", label: "User Agreement" },
  { to: "/voting-terms", label: "Voting Platform Terms" },
  { href: "https://stream.theartistry360.com/legal/terms", label: "Stream: Terms of Use" },
  { href: "https://stream.theartistry360.com/legal/refunds", label: "Stream: Refunds & Cancellation" },
];

export default function PrivacyPage() {
  return (
    <div className="shell page-top section-b">
      {/* Centred: contents on the left, text beside them, no empty band on the right */}
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-10 max-w-3xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand">Legal</p>
          <h1 className="text-title">{privacy.title}</h1>
          <p className="mt-3 text-small text-text-muted">Last updated {privacy.updated} · {COMPANY.name}</p>
          {LEGAL_DRAFT && (
            <p className="mt-5 flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-small text-warning">
              <FileWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Draft for The Artistry360's review with a lawyer before launch. Not yet in force.
            </p>
          )}
        </header>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start">
            <nav aria-label="On this page">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-text-muted">On this page</p>
              <ol className="flex flex-col gap-1 border-l border-white/10">
                {privacy.sections.map((s) => (
                  <li key={s.id}><a href={`#${s.id}`} className="-ml-px block border-l border-transparent py-1 pl-4 text-small text-text-secondary hover:border-brand hover:text-text-primary">{s.title}</a></li>
                ))}
              </ol>
            </nav>
            <nav aria-label="Other legal documents">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-text-muted">Also see</p>
              <ul className="flex flex-col">
                {OTHER.map((o) => (
                  <li key={o.label}>
                    {o.to ? (
                      <NavLink to={o.to} className="inline-flex min-h-10 items-center text-small text-text-secondary hover:text-brand">{o.label}</NavLink>
                    ) : (
                      <a href={o.href} className="inline-flex min-h-10 items-center text-small text-text-secondary hover:text-brand">{o.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <article className="flex max-w-3xl flex-col gap-10">
            <section aria-labelledby="in-brief" className="rounded-3xl border border-brand/25 bg-brand/5 p-6">
              <h2 id="in-brief" className="mb-3 text-subheading font-bold">In brief</h2>
              <Blocks blocks={[{ list: privacy.summary }]} />
            </section>
            {privacy.sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
                <h2 id={`${s.id}-h`} className="mb-4 text-heading">{i + 1}. {s.title}</h2>
                <div className="flex flex-col gap-4"><Blocks blocks={s.blocks} /></div>
              </section>
            ))}
            <p className="flex items-center gap-2 rounded-3xl border border-white/8 bg-surface-card/60 p-6 text-small text-text-secondary">
              <Mail className="h-4 w-4 text-brand" aria-hidden="true" /> Questions? <a href={`mailto:${COMPANY.email}`} className="font-semibold text-brand hover:underline">{COMPANY.email}</a> · {COMPANY.phone}
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}
