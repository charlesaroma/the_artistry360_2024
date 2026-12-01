/* Audition Video */
import { useState } from "react";
import { Lock, Play } from "lucide-react";

import { youtubeEmbed, youtubeThumb } from "@/utils/video";

const ugx = (n) => `UGX ${Number(n).toLocaleString("en-UG")}`;

/**
 * A contestant's audition video (docs/21). Locked while their registration fee is unpaid: the page then holds
 * no video at all (the server leaves it out), only the offer to pay, which anyone may take up once for everyone.
 * Unlocked: YouTube's thumbnail until pressed; only then does the (no-cookie) player load.
 */
export default function AuditionVideo({ participant, feeUGX, onUnlock }) {
  const [playing, setPlaying] = useState(false);
  const audition = participant.audition;
  if (!audition) return null;

  if (audition.locked || !audition.videoId) {
    return (
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
        <div className="relative aspect-video">
          <img src={participant.photo} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-md" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 px-6 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/20">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-bold text-white">{participant.fullName}'s audition video</p>
            <p className="text-xs leading-relaxed text-white/80">Pay the registration fee to watch. Once it's paid, the video opens for everyone: family and friends don't pay again.</p>
          </div>
        </div>
        {onUnlock && (
          <button type="button" onClick={onUnlock} className="btn btn-primary w-full rounded-none">
            <Lock className="h-4 w-4" aria-hidden="true" />
            {feeUGX > 0 ? `Pay ${ugx(feeUGX)} to watch` : "Pay registration fee"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
      {playing ? (
        <iframe
          src={youtubeEmbed(audition.videoId)}
          title={`${participant.fullName}'s audition video`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${participant.fullName}'s audition video`} className="group absolute inset-0 cursor-pointer">
          <img src={youtubeThumb(audition.videoId)} alt="" loading="lazy" className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-brand text-black shadow-[0_8px_30px_rgb(0_0_0/0.5)] transition-transform group-hover:scale-110">
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
            </span>
          </span>
          <span className="absolute bottom-2 left-3 text-xs font-bold uppercase tracking-widest text-white/90 drop-shadow">Audition video</span>
        </button>
      )}
    </div>
  );
}
