/* Episode Form */
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, FileVideo, X } from "lucide-react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useSeriesEditor, validateVideo } from "@/store/tanstackStore/queries/admin";
import { captureFrames, readVideoMeta } from "@/StudioDashboard/lib/media";
import { useUploads } from "@/StudioDashboard/lib/uploads/useUploads";
import { formatBytes } from "@/utils/format";
import { localTimeZone, VIDEO_EXTENSIONS } from "@/utils/streaming";
import CaptionsField from "../titleForm/CaptionsField";
import ImageDrop from "../titleForm/ImageDrop";
import { episodeSchema, fromEpisodeForm, toEpisodeForm } from "./episodeSchema";

/**
 * Add or edit one episode: number, title, synopsis, still, the intro (for
 * Skip intro), an optional release time, and its video. Saving starts the
 * upload in the Studio dock, so you can add the next episode while it runs.
 */
export default function EpisodeForm({ series, seasonNo, episode, nextNumber, onDone }) {
  const editor = useSeriesEditor(series.id);
  const uploads = useUploads();
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [serverError, setServerError] = useState("");
  const { register, control, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(episodeSchema),
    defaultValues: toEpisodeForm(episode, nextNumber),
  });
  const still = useWatch({ control, name: "still" });
  const hasVideo = episode && episode.video?.status !== "none";

  const pick = (f) => {
    const problem = validateVideo(f);
    setFileError(problem ?? "");
    setFile(problem ? null : f);
  };

  const submit = handleSubmit(async (values) => {
    setServerError("");
    try {
      const data = fromEpisodeForm(values);
      let episodeId = episode?.id;
      if (episodeId) await editor.updateEpisode(episodeId, data);
      else ({ episodeId } = await editor.addEpisode(seasonNo, data));

      if (file) {
        const [meta, stills] = await Promise.all([readVideoMeta(file), data.still ? [] : captureFrames(file)]);
        // No still chosen: take one from the video, like a film's poster.
        if (!data.still && stills[1]) await editor.updateEpisode(episodeId, { still: stills[1] });
        uploads.start({ file, titleId: series.id, episodeId, title: `${series.title} · S${seasonNo}:E${data.number}`, meta });
      }
      onDone();
    } catch (err) {
      setServerError(err.message || "That didn't save. Try again.");
    }
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <button type="button" onClick={onDone} className="inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Season {seasonNo} episodes
      </button>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[6rem_minmax(0,1fr)]">
        <Field label="Episode" type="number" min={1} input={register("number")} error={errors.number?.message} />
        <Field label="Title" input={register("title")} error={errors.title?.message} />
      </div>
      <Field label="Synopsis" as="textarea" rows={3} input={register("synopsis")} error={errors.synopsis?.message} hint="One or two lines; shows under the episode on the stream site." />

      {/* Video */}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-text-secondary">Video</legend>
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-white/15 p-4">
          <FileVideo className="h-6 w-6 text-text-muted" aria-hidden="true" />
          <span className="min-w-0 flex-1 text-sm text-text-secondary">
            {file ? <><span className="font-semibold text-text-primary">{file.name}</span> · {formatBytes(file.size)}</> : hasVideo ? `${episode.video.fileName ?? "Uploaded video"} (choose a file to replace it)` : "No video yet. It uploads in the background after you save."}
          </span>
          {file && (
            <button type="button" onClick={() => setFile(null)} aria-label="Remove chosen file" className="grid h-9 w-9 place-items-center rounded-lg text-text-muted hover:bg-white/8">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <Button variant="ghost" onClick={() => fileRef.current?.click()} className="min-h-10 px-4">{file || hasVideo ? "Choose another" : "Choose video"}</Button>
          <input ref={fileRef} type="file" accept={VIDEO_EXTENSIONS} className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        {fileError && <p role="alert" className="text-xs font-semibold text-danger">{fileError}</p>}
      </fieldset>

      {/* Captions save at once, so only for an episode that exists. */}
      {episode && <CaptionsField titleId={series.id} episodeId={episode.id} />}

      <ImageDrop label="Still" hint="16:9, a frame from the episode. Left empty, one is taken from the video." value={still} onChange={(v) => setValue("still", v, { shouldDirty: true })} aspect="aspect-video" maxWidth={640} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Field label="Intro starts" placeholder="0:04" input={register("introStart")} error={errors.introStart?.message} />
        <Field label="Intro ends" placeholder="0:32" input={register("introEnd")} error={errors.introEnd?.message} hint="For the Skip intro button." />
        <Field label="Release (optional)" type="datetime-local" input={register("releaseAt")} error={errors.releaseAt?.message} hint={`Your time zone: ${localTimeZone()}. Empty: out once the video is ready.`} />
      </div>

      {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
      <div className="flex justify-end gap-3 border-t border-white/5 pt-5">
        <Button variant="ghost" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{episode ? "Save episode" : file ? "Add episode & upload" : "Add episode"}</Button>
      </div>
    </form>
  );
}
