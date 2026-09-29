/* Reel Form Schema */
import { z } from "zod";

export const REEL_CATEGORIES = [
  { value: "highlight", label: "Scene cut" },
  { value: "monologue", label: "Monologue" },
  { value: "audition", label: "Audition" },
  { value: "bts", label: "Behind the scenes" },
  { value: "teaser", label: "Teaser" },
];

export const MIN_SECONDS = 5;
export const MAX_SECONDS = 60;

/** "1:40" or "1:02:10" -> seconds. */
export const toSeconds = (text) => text.split(":").reduce((total, part) => total * 60 + Number(part), 0);
/** 100 -> "1:40". */
export const toClock = (s = 0) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(Math.floor(s % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

const clock = z.string().trim().regex(/^\d{1,2}(:\d{2}){1,2}$/, "Use m:ss, e.g. 1:40.");

export const reelSchema = z
  .object({
    title: z.string().trim().min(1, "Give the reel a headline."),
    titleId: z.string().min(1, "Pick the title this scene comes from."),
    category: z.enum(["highlight", "monologue", "audition", "bts", "teaser"]),
    caption: z.string().trim().min(1, "Say what happens in the scene.").max(220, "Keep it under 220 characters."),
    start: clock,
    end: clock,
    poster: z.union([z.literal(""), z.string().trim().url("Paste an image link, or leave it empty to use the title's poster.")]),
    talentName: z.string().trim(),
    talentRole: z.string().trim(),
    talentAvatar: z.union([z.literal(""), z.string().trim().url("Paste an image link.")]),
    published: z.boolean(),
    featured: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (!/^\d/.test(v.start) || !/^\d/.test(v.end)) return;
    const length = toSeconds(v.end) - toSeconds(v.start);
    if (length <= 0) ctx.addIssue({ code: "custom", path: ["end"], message: "The scene must end after it starts." });
    else if (length < MIN_SECONDS) ctx.addIssue({ code: "custom", path: ["end"], message: `At least ${MIN_SECONDS} seconds.` });
    else if (length > MAX_SECONDS) ctx.addIssue({ code: "custom", path: ["end"], message: `Keep reels to ${MAX_SECONDS} seconds or less.` });
  });

export const toReelForm = (r) => ({
  title: r?.title ?? "",
  titleId: r?.titleId ?? "",
  category: r?.category ?? "highlight",
  caption: r?.caption ?? "",
  start: toClock(r?.clip?.start ?? 0),
  end: toClock(r?.clip?.end ?? 30),
  poster: r?.poster ?? "",
  talentName: r?.talent?.name ?? "",
  talentRole: r?.talent?.role ?? "",
  talentAvatar: r?.talent?.avatar ?? "",
  published: (r?.status ?? "draft") === "published",
  featured: Boolean(r?.featured),
});

/** Form values -> a reel. The poster falls back to the title's own (a frame, not a portrait). */
export function fromReelForm(v, film) {
  const start = toSeconds(v.start);
  const end = toSeconds(v.end);
  return {
    title: v.title,
    titleId: v.titleId,
    titleName: film?.title ?? "",
    category: v.category,
    caption: v.caption,
    clip: { start, end },
    duration: end - start,
    poster: v.poster || film?.backdrop || film?.poster || "",
    talent: v.talentName ? { name: v.talentName, role: v.talentRole, ...(v.talentAvatar ? { avatar: v.talentAvatar } : {}) } : undefined,
    status: v.published ? "published" : "draft",
    featured: v.published && v.featured,
  };
}
