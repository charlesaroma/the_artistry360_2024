/* Gallery Coming Soon */
// Shown on /gallery while the Studio has no visible photos at all, in place of
// the empty alumni slider and photo grid: say photos are on their way, and give
// the visitor somewhere to go meanwhile (the socials, the community, events, classes).
import { CalendarDays, GraduationCap, Images, Users } from "lucide-react";

import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { Instagram, TikTok, YouTube } from "@/components/ui/BrandIcons";
import { useCommunity } from "@/store/tanstackStore/queries/site";
import { SOCIAL_LINKS, communityLink } from "@/utils/siteContact";

const SOCIALS = [
  { label: "Instagram", icon: Instagram, url: SOCIAL_LINKS.instagram },
  { label: "TikTok", icon: TikTok, url: SOCIAL_LINKS.tiktok },
  { label: "YouTube", icon: YouTube, url: SOCIAL_LINKS.youtube },
];

const social =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-border-default bg-surface-card px-4 text-xs font-bold uppercase tracking-widest text-text-secondary transition-colors hover:border-brand/40 hover:text-brand";

export default function GalleryComingSoon() {
  const { data: communitySettings } = useCommunity();
  const community = communityLink(communitySettings);

  return (
    <div className="shell relative z-10 pb-24">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 rounded-2xl border border-border-default bg-surface-card/60 px-6 py-14 text-center md:px-12">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-brand/30 bg-brand/10">
          <Icon icon={Images} className="h-6 w-6 text-brand" />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-bold text-text-primary md:text-2xl">Photos are on their way</h2>
          <p className="text-sm text-text-secondary">
            Photos from our classes, sets and events will be here soon. Until then, see what we're up to on our socials.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {SOCIALS.map((s) => (
            <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" className={social}>
              <Icon icon={s.icon} className="h-4 w-4" /> {s.label}
            </a>
          ))}
          {community && (
            <a href={community.url} target="_blank" rel="noopener noreferrer" className={social}>
              <Icon icon={Users} className="h-4 w-4" /> {community.label}
            </a>
          )}
        </div>

        <div className="flex w-full flex-col justify-center gap-3 border-t border-border-subtle pt-6 sm:flex-row">
          <Button to="/tickets">
            <Icon icon={CalendarDays} className="h-4 w-4" /> Upcoming events
          </Button>
          <Button to="/classes" variant="ghost">
            <Icon icon={GraduationCap} className="h-4 w-4" /> See our classes
          </Button>
        </div>
      </div>
    </div>
  );
}
