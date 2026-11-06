/* About Hero */
export default function AboutHero() {
  return (
    <section className="shell relative overflow-hidden page-top pb-[clamp(2rem,5vw,4rem)] text-center">
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
      <p className="mb-4 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest text-brand">
        About Us</p>
      <h1 className="text-title mx-auto max-w-3xl text-text-primary">
        We train, develop and showcase{" "}
        <span className="bg-linear-to-r from-brand to-brand-light bg-clip-text text-transparent">performing artists</span>
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
        The Artistry360 is a premier talent development academy, casting hub and creative incubator in Kampala, dedicated to
        shaping the next generation of African storytellers. It is built on one conviction: raw passion deserves world-class
        preparation.
      </p>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-text-muted">
        We bridge the gap between natural talent and the demands of the global entertainment industry, with hands-on
        training, industry-standard casting and grassroots outreach that give creatives the tools, discipline and community
        to step into the spotlight and stay there.
      </p>
    </section>
  );
}
