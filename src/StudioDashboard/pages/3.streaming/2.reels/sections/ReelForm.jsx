/* Reel Form */
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { REEL_CATEGORIES, fromReelForm, reelSchema, toClock, toReelForm, toSeconds } from "./reelSchema";

/**
 * Create or edit a reel: the title it comes from, the scene's start and end
 * on that title's video, what it shows, who is in it, and whether it is live
 * or featured. Viewers can jump from the reel into the title at the start.
 */
export default function ReelForm({ reel, titles, onClose, onSave }) {
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(reelSchema),
    defaultValues: toReelForm(reel),
  });
  const titleId = useWatch({ control, name: "titleId" });
  const film = titles.find((t) => t.id === titleId);
  const filmLength = film?.video?.duration;

  const submit = handleSubmit(async (v) => {
    if (filmLength && toSeconds(v.end) > filmLength) {
      setError("end", { message: `The title is only ${toClock(filmLength)} long.` });
      return;
    }
    await onSave(fromReelForm(v, film));
    onClose();
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={reel ? `Edit ${reel.title}` : "New Reel"}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={isSubmitting}>Save reel</Button>
        </div>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <Field label="Headline" input={register("title")} error={errors.title?.message} hint="What viewers see on the card, e.g. “Interrogation Scene Climax”." />
        <Field
          label="From Title"
          input={register("titleId")}
          error={errors.titleId?.message}
          options={[{ value: "", label: "Choose a title…" }, ...titles.map((t) => ({ value: t.id, label: t.title }))]}
          hint="“Watch the film” on the reel opens this title at the start of the scene."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Field label="Scene Starts" input={register("start")} error={errors.start?.message} placeholder="1:40" inputMode="numeric" />
          <Field label="Scene Ends" input={register("end")} error={errors.end?.message} placeholder="2:34" inputMode="numeric" hint={filmLength ? `Title length ${toClock(filmLength)}` : "5 to 60 seconds"} />
          <Field label="Category" input={register("category")} options={REEL_CATEGORIES} />
        </div>
        <Field label="Caption" as="textarea" rows={3} input={register("caption")} error={errors.caption?.message} />
        <Field
          label="Poster Image"
          input={register("poster")}
          error={errors.poster?.message}
          placeholder="https://…"
          hint="A frame from the scene, not a portrait: headshots belong on talent profiles. Empty uses the title's own backdrop."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Field label="Who's In It" input={register("talentName")} placeholder="Brian O." />
          <Field label="Role" input={register("talentRole")} placeholder="as Tendo" />
          <Field label="Avatar Image" input={register("talentAvatar")} error={errors.talentAvatar?.message} placeholder="https://…" />
        </div>
        <div className="flex flex-col gap-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" {...register("published")} />
            <span className="text-sm text-text-primary">Published (shown on the stream site)</span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" {...register("featured")} />
            <span className="text-sm text-text-primary">Featured at the top of /reels (replaces the current one)</span>
          </label>
        </div>
      </form>
    </Modal>
  );
}
