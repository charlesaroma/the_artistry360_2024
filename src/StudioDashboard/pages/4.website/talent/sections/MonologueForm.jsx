/* Monologue Form */
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { readVideoMeta } from "@/StudioDashboard/lib/media";
import { youtubeId } from "@/utils/video";

const schema = z.object({
  talentId: z.string().regex(/^T-\d{3,}$/, "Choose a talent."),
  title: z.string().trim().min(3, "Give the clip a title.").max(100, "Keep it under 100 characters."),
  source: z.enum(["youtube", "upload"]),
  url: z.string().trim(),
}).refine((v) => v.source !== "youtube" || youtubeId(v.url), { path: ["url"], message: "Paste a YouTube video link (youtube.com/watch?v=… or youtu.be/…)." })
  .refine((v) => v.source !== "upload" || v.url, { path: ["url"], message: "Choose a video file." });

const MAX_UPLOAD = 500 * 1024 * 1024; // 500 MB: a monologue is minutes, not a film

/**
 * Add a monologue: a YouTube link, or a video file. In this demo an upload
 * plays from the browser for the session; with the backend it goes to the
 * video provider like any title, and the stored link is its https playback.
 */
export default function MonologueForm({ talent, onSubmit, saving }) {
  const [fileError, setFileError] = useState("");
  const { register, handleSubmit, control, getValues, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { talentId: "", title: "", source: "youtube", url: "", duration: undefined },
  });
  const source = useWatch({ control, name: "source" });

  const pickFile = async (e) => {
    const file = e.target.files?.[0];
    setFileError("");
    if (!file) return;
    if (!file.type.startsWith("video/")) return setFileError("That isn't a video file.");
    if (file.size > MAX_UPLOAD) return setFileError("Keep monologues under 500 MB.");
    const { duration } = await readVideoMeta(file);
    setValue("url", URL.createObjectURL(file), { shouldValidate: true });
    setValue("duration", Math.round(duration) || undefined);
  };

  return (
    <form onSubmit={handleSubmit((v) => onSubmit({ ...v, duration: getValues("duration") }))} noValidate className="flex flex-col gap-5">
      <Field
        label="Talent"
        options={[{ value: "", label: "Choose a talent…" }, ...talent.map((t) => ({ value: t.talentId, label: `${t.talentId} · ${t.firstName}` }))]}
        input={register("talentId")}
        error={errors.talentId?.message}
      />
      <Field label="Title" placeholder="e.g. Dramatic monologue: The Letter" input={register("title")} error={errors.title?.message} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-text-secondary">Source</legend>
        <div className="flex gap-4">
          {[["youtube", "YouTube"], ["upload", "Upload"]].map(([value, label]) => (
            <label key={value} className="flex min-h-11 items-center gap-2 text-sm text-text-primary">
              <input type="radio" value={value} {...register("source", { onChange: () => setValue("url", "") })} className="h-4 w-4 accent-(--color-brand)" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {source === "youtube" ? (
        <Field label="YouTube link" type="url" placeholder="https://youtu.be/…" input={register("url")} error={errors.url?.message} hint="Unlisted videos work too. It plays in a privacy-enhanced player." />
      ) : (
        <Field label="Video file" error={fileError || errors.url?.message} hint="MP4 or MOV, up to 500 MB.">
          <input type="file" accept="video/*" onChange={pickFile} className="input py-2.5" />
        </Field>
      )}

      <Button type="submit" loading={saving} className="self-end">Add monologue</Button>
    </form>
  );
}
