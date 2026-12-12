/* Photo Strip */
import { Images } from "lucide-react";

const TILE = "overflow-hidden bg-surface-card rounded-2xl shadow-xl border border-border-default";

/**
 * The profile's left column. With extra photos (Talent.photos) it is a strip of the profile photo and each pose,
 * all in colour, that scrolls: a column beside the header photo on a computer, a row to swipe on a phone. Each
 * photo opens full screen. With none, it is the profile photo twice (colour, then black and white), as before.
 */
export default function PhotoStrip({ profile, photos, onOpen }) {
  if (photos.length < 2) {
    return (
      <div className="w-full lg:w-[25%] flex flex-row lg:flex-col gap-4">
        <div className={`w-1/2 lg:w-full flex-1 ${TILE}`}>
          <img src={profile.profileImg} alt={`Talent ${profile.talentId}`} className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-700" />
        </div>
        <div className={`w-1/2 lg:w-full flex-1 ${TILE}`}>
          <img src={profile.profileImg} alt={`Talent ${profile.talentId} action`} className="w-full h-full object-cover opacity-70 grayscale hover:grayscale-0 hover:scale-105 transition-all duration-700" />
        </div>
      </div>
    );
  }

  return (
    // On a computer the column takes the row's height (the header photo's) without stretching it, and scrolls.
    <div className="relative w-full lg:w-[25%]">
      <ul
        aria-label={`Photos of ${profile.talentId}`}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 lg:absolute lg:inset-0 lg:snap-y lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pb-0"
      >
        {photos.map((src, i) => (
          <li key={`${i}-${src.slice(-24)}`} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-full">
            <button
              type="button"
              onClick={() => onOpen(src)}
              aria-label={`Open photo ${i + 1} of ${photos.length}`}
              className={`group block aspect-[4/5] w-full cursor-pointer ${TILE}`}
            >
              <img src={src} alt="" loading={i < 2 ? "eager" : "lazy"} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      {/* A hint that there's more than fits: the count, and a fade at the bottom of the column. */}
      <span className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
        <Images className="h-3.5 w-3.5" aria-hidden="true" /> {photos.length} photos
      </span>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-16 rounded-b-2xl bg-linear-to-t from-surface-primary/80 to-transparent lg:block" />
    </div>
  );
}
