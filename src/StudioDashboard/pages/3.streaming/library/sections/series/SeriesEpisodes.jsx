/* Series Episodes */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { titleQueries, useSeriesEditor } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import EpisodeForm from "./EpisodeForm";
import EpisodeRow from "./EpisodeRow";

/**
 * The Episodes tab of a series: season tabs (add, rename, remove an empty
 * one), the season's episodes in order, and the episode form. Every change
 * saves at once; the title form's Save is only for the series' details.
 */
export default function SeriesEpisodes({ titleId }) {
  // Read the live record: uploads and edits land while the editor is open.
  const { data: titles = [] } = useQuery(titleQueries.list());
  const series = titles.find((t) => t.id === titleId);
  const editor = useSeriesEditor(titleId);
  const [seasonNo, setSeasonNo] = useState(1);
  const [form, setForm] = useState(null); // null · { episode: null | Episode }
  const [confirming, setConfirming] = useState(null); // an episode awaiting delete
  const [error, setError] = useState("");

  if (!series) return null;
  const seasons = series.seasons ?? [];
  const season = seasons.find((s) => s.number === seasonNo) ?? seasons[0];
  const episodes = season?.episodes ?? [];
  const nextNumber = Math.max(0, ...episodes.map((e) => e.number)) + 1;

  const act = async (fn) => {
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(err.message || "That didn't save. Try again.");
    }
  };

  if (form && season) {
    return <EpisodeForm key={form.episode?.id ?? "new"} series={series} seasonNo={season.number} episode={form.episode} nextNumber={nextNumber} onDone={() => setForm(null)} />;
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Seasons */}
      <div role="tablist" aria-label="Seasons" className="flex flex-wrap items-center gap-2">
        {seasons.map((s) => (
          <button
            key={s.number}
            type="button"
            role="tab"
            aria-selected={s.number === season?.number}
            onClick={() => setSeasonNo(s.number)}
            className={cn(
              "min-h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold transition-colors",
              s.number === season?.number ? "border-brand bg-brand/10 text-brand" : "border-white/10 text-text-secondary hover:border-white/25",
            )}
          >
            {s.title || `Season ${s.number}`} <span className="text-xs tabular-nums opacity-70">{s.episodes.length}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => act(async () => { const t = await editor.addSeason(); setSeasonNo(Math.max(...t.seasons.map((s) => s.number))); })}
          disabled={editor.busy}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-white/20 px-4 text-sm font-semibold text-text-muted hover:border-brand hover:text-brand"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Season
        </button>
      </div>

      {season && (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-text-secondary">Season name</span>
              <input
                key={season.number}
                defaultValue={season.title}
                onBlur={(e) => e.target.value !== season.title && act(() => editor.renameSeason(season.number, e.target.value))}
                className="input"
              />
            </label>
            <Button
              variant="ghost"
              onClick={() => act(async () => { await editor.removeSeason(season.number); setSeasonNo(seasons[0]?.number ?? 1); })}
              disabled={episodes.length > 0 || seasons.length === 1}
              title={episodes.length ? "Delete its episodes first" : seasons.length === 1 ? "A series keeps at least one season" : "Delete this season"}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete season
            </Button>
            <Button onClick={() => setForm({ episode: null })}><Plus className="h-4 w-4" aria-hidden="true" /> Add episode {nextNumber}</Button>
          </div>

          {episodes.length ? (
            <ol className="flex flex-col gap-2">
              {episodes.map((e) =>
                confirming?.id === e.id ? (
                  <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-danger/30 bg-danger-muted p-4 text-sm">
                    <span className="flex-1 text-text-primary">Delete episode {e.number}, "{e.title}", and its video?</span>
                    <Button variant="ghost" onClick={() => setConfirming(null)}>Keep</Button>
                    <Button variant="danger" loading={editor.busy} onClick={() => act(async () => { await editor.deleteEpisode(e.id); setConfirming(null); })}>Delete</Button>
                  </li>
                ) : (
                  <EpisodeRow key={e.id} titleId={series.id} episode={e} onEdit={(ep) => setForm({ episode: ep })} onDelete={setConfirming} />
                ),
              )}
            </ol>
          ) : (
            <p className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-text-muted">No episodes in this season yet. Add the first one; its video uploads in the background.</p>
          )}
        </>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}
