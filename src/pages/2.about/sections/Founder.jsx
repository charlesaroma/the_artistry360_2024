/* Founder */
// Written by hand on purpose: the founder is not a roster talent, so nothing
// here comes from the talent profiles.
import founderPhoto from "@/assets/images/alexon-audax.jpg";

export default function Founder() {
  return (
    <section className="shell section-b flex flex-col items-center gap-12 lg:flex-row">
      <div className="w-full max-w-sm shrink-0 overflow-hidden rounded-3xl border border-border-default lg:w-2/5">
        <img src={founderPhoto} alt="Alexon Audax Mulokozi, founder of The Artistry360" loading="lazy" className="aspect-4/5 h-full w-full object-cover" />
      </div>
      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand">Founder &amp; Master Coach</p>
        <h2 className="text-title mb-2 text-text-primary">Alexon Audax Mulokozi</h2>
        <p className="mb-6 text-sm font-semibold text-text-muted">Founder &amp; Creative Director, The Artistry360</p>
        <div className="space-y-4 text-base leading-relaxed text-text-secondary">
          <p>
            Alexon Audax (popularly known as Lex Dax) is a Tanzanian-born, Ugandan-based actor, director, production designer
            and dedicated acting coach. With standout performances as Marcus Lubogo in <em>Beloved</em> and Kaheru in{" "}
            <em>Sanyu</em>, alongside award-winning roles in films like <em>24 Hours</em>, he knows first-hand what it takes to
            survive, thrive and command attention in the industry.
          </p>
          <p>
            Driven by deep faith, a relentless work ethic and a passion for mentorship, Alexon founded The Artistry360 to build
            the kind of platform he wished he had when starting out. His training rejects comfort and laziness, pushing
            creatives to embrace the terrifying, beautiful process of becoming great. He doesn&rsquo;t just teach performance:
            he builds the mindset, discipline and emotional honesty of true leaders in the creative space.
          </p>
        </div>
        <blockquote className="mt-8 border-l-2 border-brand pl-5">
          <p className="text-base italic leading-relaxed text-text-primary">
            &ldquo;The moment you step onto the stage or in front of the camera, there is no room to be comfortable. Greatness
            requires you to do it anyway, even when you are scared. At The Artistry360, we don&rsquo;t just teach you how to
            act; we give you the courage to be seen.&rdquo;
          </p>
          <footer className="mt-3 text-sm font-semibold text-brand">Alexon Audax</footer>
        </blockquote>
      </div>
    </section>
  );
}
