/* Form Section */
// A numbered block of the ticket form: what the section is for, then its fields.
export default function FormSection({ n, title, description, children }) {
  return (
    <section aria-labelledby={`sec-${n}`} className="grid grid-cols-1 gap-6 border-t border-white/10 pt-8 first:border-t-0 first:pt-0 lg:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] lg:gap-10">
      <header className="flex gap-3 lg:flex-col lg:gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-black" aria-hidden="true">{n}</span>
        <div>
          <h3 id={`sec-${n}`} className="text-subheading text-text-primary">{title}</h3>
          <p className="mt-1 text-small text-text-muted">{description}</p>
        </div>
      </header>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </section>
  );
}
