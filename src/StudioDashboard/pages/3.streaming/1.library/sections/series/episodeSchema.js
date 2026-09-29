/* Episode Schema */
import { z } from "zod";

/** "1:05" or "1:02:05" to seconds; "" stays empty. */
export function toSeconds(text) {
  if (!text?.trim()) return null;
  const parts = text.trim().split(":").map(Number);
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return NaN;
  return parts.reduce((total, n) => total * 60 + n, 0);
}
export const toClock = (s) => (s == null ? "" : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`);

const clock = z.string().trim().refine((v) => v === "" || /^\d{1,2}(:\d{2}){1,2}$/.test(v), "Use m:ss, e.g. 0:32");

export const episodeSchema = z
  .object({
    number: z.coerce.number().int().min(1, "Episodes start at 1.").max(999),
    title: z.string().trim().min(1, "Give the episode a title.").max(100, "Keep it under 100 characters."),
    synopsis: z.string().trim().max(300, "Keep it under 300 characters; it shows under the episode."),
    still: z.string(),
    introStart: clock,
    introEnd: clock,
    releaseAt: z.string(),
  })
  .refine((v) => (v.introStart === "") === (v.introEnd === ""), { path: ["introEnd"], message: "Give both the start and the end, or neither." })
  .refine((v) => !v.introStart || toSeconds(v.introEnd) > toSeconds(v.introStart), { path: ["introEnd"], message: "The intro must end after it starts." });

const localInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const toEpisodeForm = (e, nextNumber) => ({
  number: e?.number ?? nextNumber,
  title: e?.title ?? "",
  synopsis: e?.synopsis ?? "",
  still: e?.still ?? "",
  introStart: toClock(e?.intro?.start),
  introEnd: toClock(e?.intro?.end),
  releaseAt: localInput(e?.releaseAt),
});

export const fromEpisodeForm = (v) => ({
  number: v.number,
  title: v.title,
  synopsis: v.synopsis,
  still: v.still,
  intro: v.introStart ? { start: toSeconds(v.introStart), end: toSeconds(v.introEnd) } : null,
  releaseAt: v.releaseAt ? new Date(v.releaseAt).toISOString() : null,
});
