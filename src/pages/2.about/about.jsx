/* About Page */
// Vision, mission, team and partners copy arrives from The Artistry360 in
// Phase 1 (MOU 8.1); see docs/06-site.md.
import AboutHero from "./sections/AboutHero";
import Founder from "./sections/Founder";
import WhatWeDo from "./sections/WhatWeDo";

export default function AboutPage() {
  return (
    <div className="w-full bg-surface-primary">
      <AboutHero />
      <WhatWeDo />
      <Founder />
    </div>
  );
}
