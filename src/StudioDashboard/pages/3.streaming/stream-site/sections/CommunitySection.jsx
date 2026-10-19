/* Community Section */
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import Field from "@/components/ui/Field";
import Panel from "@/StudioDashboard/components/Panel";
import CommunityCardPreview from "./CommunityCardPreview";
import SaveBar from "./SaveBar";

const schema = z.object({
  enabled: z.boolean(),
  heading: z.string().trim().min(1, "Give the block a heading.").max(60),
  body: z.string().trim().max(140),
  // Empty, or the exact invite link shape WhatsApp uses for each.
  channelUrl: z.union([z.literal(""), z.string().trim().regex(/^https:\/\/(www\.)?whatsapp\.com\/channel\/[A-Za-z0-9]+/, "Use the channel invite link: https://whatsapp.com/channel/…")]),
  groupUrl: z.union([z.literal(""), z.string().trim().regex(/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+/, "Use the group invite link: https://chat.whatsapp.com/…")]),
});

/** The WhatsApp Channel and Group block on every film page (the Client's request). */
export default function CommunitySection({ value, onSave }) {
  const { register, control, handleSubmit, reset, formState: { errors, isDirty, isSubmitting, isSubmitSuccessful } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: value,
  });
  // Every field as typed, for the live preview.
  const live = useWatch({ control });
  const save = handleSubmit(async (v) => reset((await onSave({ community: v })).community));

  return (
    <Panel title="Community · WhatsApp">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <form onSubmit={save} noValidate className="flex flex-col gap-6">
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" {...register("enabled")} />
            <span className="text-sm text-text-primary">Show on every film page</span>
          </label>
          <Field label="Heading" input={register("heading")} error={errors.heading?.message} />
          <Field label="Line under the heading" input={register("body")} error={errors.body?.message} />
          <Field label="WhatsApp Channel link" type="url" placeholder="https://whatsapp.com/channel/…" input={register("channelUrl")} error={errors.channelUrl?.message} hint="Broadcast updates: new releases, class times." />
          <Field label="WhatsApp Group link" type="url" placeholder="https://chat.whatsapp.com/…" input={register("groupUrl")} error={errors.groupUrl?.message} hint="The conversation space for members." />
        </form>
        <div>
          {/* Preview: dimmed while the block is switched off. */}
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-text-muted">Preview on a film page</p>
          <div className={live.enabled ? "" : "opacity-40"}>
            <CommunityCardPreview {...live} />
          </div>
          {!live.channelUrl && !live.groupUrl && (
            <p className="mt-3 text-xs text-text-muted">A button without a link shows as "Soon" on the site until you add it.</p>
          )}
        </div>
      </div>
      <SaveBar dirty={isDirty} saving={isSubmitting} saved={isSubmitSuccessful} onSave={save} label="Save community" />
    </Panel>
  );
}
