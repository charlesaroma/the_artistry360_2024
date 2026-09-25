/* About Hero */
export default function AboutHero() {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-36 text-center sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
      <p className="mb-4 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest text-brand">
        <span className="h-px w-8 bg-brand" /> About Us <span className="h-px w-8 bg-brand" />
      </p>
      <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-text-primary md:text-6xl">
        We train, develop and showcase{" "}
        <span className="bg-linear-to-r from-brand to-brand-light bg-clip-text text-transparent">performing artists</span>
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
        The Artistry360 is an acting academy and creative arts brand in Kampala. We train actors from their first class to
        their first role, and we produce film and stage work that puts them in front of an audience.
      </p>
    </section>
  );
}
