/* About Page */
// All copy here is written by hand (nothing from the API). The founder is not a
// roster talent, so that section does not read the talent profiles either.
import AboutCta from "./sections/AboutCta";
import AboutHero from "./sections/AboutHero";
import Founder from "./sections/Founder";
import VisionMission from "./sections/VisionMission";
import WhatWeDo from "./sections/WhatWeDo";

export default function AboutPage() {
  return (
    <div className="w-full bg-surface-primary">
      <AboutHero />
      <VisionMission />
      <WhatWeDo />
      <Founder />
      <AboutCta />
    </div>
  );
}
