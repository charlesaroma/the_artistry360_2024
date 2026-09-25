/* Page Header */
/**
 * Every Studio page opens the same way: eyebrow (the sidebar group), title,
 * one line of purpose, and the page's main action on the right.
 */
export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand">{eyebrow}</p>}
        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-text-muted">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2">{children}</div>}
    </header>
  );
}
