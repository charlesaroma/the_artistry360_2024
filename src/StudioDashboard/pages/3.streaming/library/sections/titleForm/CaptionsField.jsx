/* Captions Field */
import { useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Captions, Trash2, Upload } from "lucide-react";

import { removeCaptions, setCaptions, titleQueries } from "@/store/tanstackStore/queries/admin";

// The languages most viewers will want, with the name the player shows.
const LANGUAGES = [
  { lang: "en", label: "English" },
  { lang: "lg", label: "Luganda" },
  { lang: "sw", label: "Swahili" },
  { lang: "rw", label: "Kinyarwanda" },
  { lang: "nyn", label: "Runyankole" },
  { lang: "ach", label: "Acholi" },
  { lang: "fr", label: "French" },
];
const MAX_BYTES = 1_500_000;

/**
 * Subtitles for a film (`episodeId` empty) or one episode: a .vtt or .srt
 * file per language, saved at once (the form's Save isn't needed). Viewers
 * pick them from the player's CC menu. Read live, so it shows what's saved.
 */
export default function CaptionsField({ titleId, episodeId = null }) {
  const { data: titles = [] } = useQuery(titleQueries.list());
  const title = titles.find((t) => t.id === titleId);
  const owner = episodeId ? title?.seasons?.flatMap((s) => s.episodes).find((e) => e.id === episodeId) : title;
  const captions = owner?.captions ?? [];
  const inputRef = useRef(null);
  const [lang, setLang] = useState(LANGUAGES.find((l) => !captions.some((c) => c.lang === l.lang))?.lang ?? "en");
  const [problem, setProblem] = useState("");
  const meta = { invalidates: [titleQueries.all()], handlesErrors: true };
  const save = useMutation({ mutationFn: setCaptions, meta: { ...meta, success: "Captions saved" } });
  const remove = useMutation({ mutationFn: removeCaptions, meta: { ...meta, success: "Captions removed" } });

  // A series' captions are per episode (Episodes tab).
  if (!episodeId && title?.format === "series") return null;

  const take = async (file) => {
    setProblem("");
    if (!file) return;
    if (!/\.(vtt|srt)$/i.test(file.name)) return setProblem("Use a .vtt or .srt subtitles file.");
    if (file.size > MAX_BYTES) return setProblem("That file is too large (1.5 MB at most).");
    const label = LANGUAGES.find((l) => l.lang === lang)?.label ?? lang;
    try {
      await save.mutateAsync({ titleId, episodeId, lang, label, text: await file.text() });
    } catch (err) {
      setProblem(err.message);
    }
  };

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Captions</legend>
      <p className="-mt-1 text-xs text-text-muted">Subtitles viewers can turn on from the player. One .vtt or .srt file per language; adding a language again replaces it.</p>

      {captions.length > 0 && (
        <ul className="flex flex-col gap-2">
          {captions.map((c) => (
            <li key={c.lang} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-surface-card/60 px-4 py-2">
              <Captions className="h-4 w-4 text-success" aria-hidden="true" />
              <span className="flex-1 text-sm font-bold text-text-primary">{c.label} <span className="font-normal text-text-muted">({c.lang})</span></span>
              <button
                type="button"
                onClick={() => remove.mutate({ titleId, episodeId, lang: c.lang })}
                disabled={remove.isPending}
                aria-label={`Remove ${c.label} captions`}
                className="grid min-h-10 w-10 cursor-pointer place-items-center rounded-xl text-text-muted hover:bg-danger/10 hover:text-danger"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-xs text-text-secondary">
          Language
          <select value={lang} onChange={(e) => setLang(e.target.value)} className="min-h-10 cursor-pointer rounded-xl border border-border-subtle bg-surface-card px-2 text-sm text-text-primary">
            {LANGUAGES.map((l) => (
              <option key={l.lang} value={l.lang}>{l.label}{captions.some((c) => c.lang === l.lang) ? " (replace)" : ""}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => inputRef.current?.click()} disabled={save.isPending} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle px-3 text-xs font-bold text-text-primary hover:bg-surface-card disabled:opacity-60">
          <Upload className="h-4 w-4" aria-hidden="true" /> {save.isPending ? "Saving…" : "Add captions file"}
        </button>
        <input ref={inputRef} type="file" accept=".vtt,.srt,text/vtt" className="hidden" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {problem && <p role="alert" className="text-xs font-semibold text-danger">{problem}</p>}
    </fieldset>
  );
}
