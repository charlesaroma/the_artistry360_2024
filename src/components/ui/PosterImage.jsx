/* Poster Image */
// Shows a picture whole, whatever its shape. Event posters are mostly portrait or
// square, and a landscape box with `object-cover` cuts off the title and details
// printed on them. Here the picture is never cropped: it sits in the frame
// (`object-contain`) over a dimmed, blurred copy of itself that fills the leftover
// space, so a portrait poster in a wide frame still looks finished.
//
//   <PosterImage src alt className="h-52 w-full" />          fixed frame (cards): the caller sizes it
//   <PosterImage src alt natural className="w-full" />        natural: the frame takes the picture's own
//                                                             height, capped at 80% of the screen
//   <PosterImage src alt fill className="h-52 w-full" />      fill: the picture covers the frame edge to edge
//                                                             and the rest is cut off (the upper part stays
//                                                             in view); used on the home page's cards, whose
//                                                             page opens to the whole poster
//
// Children (badges, the date tile) are drawn on top.
import { cn } from "@/utils/cn";

/** Where a cropped (`fill`) picture is anchored: centred across, a quarter of the way down, where titles and logos usually sit. */
const FOCUS = "object-[50%_25%]";

export default function PosterImage({ src, alt = "", natural = false, fill = false, focus = FOCUS, className, imgClassName, loading, children }) {
  if (fill) {
    return (
      <div className={cn("relative isolate overflow-hidden bg-surface-card", className)}>
        <img src={src} alt={alt} loading={loading} className={cn("block h-full w-full object-cover", focus, imgClassName)} />
        {children}
      </div>
    );
  }
  return (
    <div className={cn("relative isolate overflow-hidden bg-surface-card", natural && "min-h-64", className)}>
      {/* The fill: decorative, so hidden from screen readers. */}
      <img src={src} alt="" aria-hidden="true" loading={loading} className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-50 blur-2xl" />
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={cn("relative block w-full object-contain", natural ? "mx-auto h-auto max-h-[80vh]" : "h-full", imgClassName)}
      />
      {children}
    </div>
  );
}
