/* Page Header */
/**
 * Every Studio page opens the same way: title, one line of purpose, and the
 * page's main action on the right. The group ("Voting ›") is in the header's
 * breadcrumb, which stays in view as the page scrolls.
 */
export default function PageHeader({ title, description, children }) {
  return (
    <header className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0 md:flex-1">
        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-text-muted">{description}</p>}
      </div>
      {children && <div className="flex w-full flex-wrap gap-2 md:w-auto md:shrink-0 [&>*]:flex-1 md:[&>*]:flex-none">{children}</div>}
    </header>
  );
}
