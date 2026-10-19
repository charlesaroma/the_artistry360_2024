/* Announcement Section */
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import Field from "@/components/ui/Field";
import Panel from "@/StudioDashboard/components/Panel";
import SaveBar from "./SaveBar";
import { optionalLink } from "@/utils/links";

const schema = z
  .object({
    enabled: z.boolean(),
    text: z.string().trim().max(120, "Keep it to one line (120 characters)."),
    linkLabel: z.string().trim().max(30),
    linkUrl: optionalLink("Use a full https:// link, or a page on the stream site such as /films."),
  })
  // Text is only required while the bar is switched on.
  .refine((v) => !v.enabled || v.text, { path: ["text"], message: "Write the announcement, or switch it off." });

export default function AnnouncementSection({ value, onSave }) {
  const { register, handleSubmit, reset, formState: { errors, isDirty, isSubmitting, isSubmitSuccessful } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: value,
  });
  // Reset to the saved copy so the form is clean and SaveBar can say Saved.
  const save = handleSubmit(async (v) => reset((await onSave({ announcement: v })).announcement));

  return (
    <Panel title="Announcement bar">
      <form onSubmit={save} noValidate className="flex flex-col gap-6">
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" {...register("enabled")} />
          <span className="text-sm text-text-primary">Show a bar above the stream site's navigation</span>
        </label>
        <Field label="Message" placeholder="New film every Friday at 8pm" input={register("text")} error={errors.text?.message} />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field label="Link text (optional)" placeholder="See the timetable" input={register("linkLabel")} error={errors.linkLabel?.message} />
          <Field label="Link (optional)" inputMode="url" placeholder="https://… or /films" input={register("linkUrl")} error={errors.linkUrl?.message} />
        </div>
      </form>
      {/* SaveBar sits outside the form but submits it through onSave. */}
      <SaveBar dirty={isDirty} saving={isSubmitting} saved={isSubmitSuccessful} onSave={save} label="Save announcement" />
    </Panel>
  );
}
