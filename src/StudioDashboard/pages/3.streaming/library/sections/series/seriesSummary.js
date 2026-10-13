/* Series Summary */
// One line and one status for a series, from its episodes' videos: what the
// library row and the editor header show instead of a film's single file.
export function seriesSummary(title) {
  const seasons = title.seasons ?? [];
  const episodes = seasons.flatMap((s) => s.episodes);
  const ready = episodes.filter((e) => e.video?.status === "ready").length;
  const busy = episodes.some((e) => ["uploading", "processing"].includes(e.video?.status));
  const failed = episodes.some((e) => e.video?.status === "failed");
  const status = failed ? "failed" : busy ? "processing" : ready ? "ready" : "none";
  const plural = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
  return {
    status,
    ready,
    total: episodes.length,
    text: `${plural(seasons.length, "season")} · ${plural(episodes.length, "episode")} · ${ready} ready`,
  };
}
