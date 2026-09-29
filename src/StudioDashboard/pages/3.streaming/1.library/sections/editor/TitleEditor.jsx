/* Title Editor */
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { cn } from "@/utils/cn";
import { formatBytes, formatDuration } from "@/utils/format";
import { VIDEO_STATUS } from "@/utils/streaming";
import StatusChip from "@/StudioDashboard/pages/3.streaming/7.shared/StatusChip";
import AccessFields from "../titleForm/AccessFields";
import CreditsFields from "../titleForm/CreditsFields";
import DetailsFields from "../titleForm/DetailsFields";
import MediaFields from "../titleForm/MediaFields";
import { fromFormValues, titleSchema, toFormValues } from "../titleForm/titleSchema";

const TABS = [
  { id: "details", label: "Details", fields: ["title", "type", "synopsis", "description", "releaseYear"] },
  { id: "media", label: "Media", fields: ["trailerUrl"] },
  { id: "credits", label: "Credits", fields: ["cast", "crew"] },
  { id: "access", label: "Access", fields: ["access", "publishStatus", "releaseAt"] },
];

/** Edits an existing title. Same field groups as the upload wizard, as tabs. */
export default function TitleEditor({ title, onClose, onSave }) {
  const [tab, setTab] = useState("details");
  const form = useForm({ resolver: zodResolver(titleSchema), defaultValues: toFormValues(title) });
  const { isSubmitting, errors, isDirty } = form.formState;
  const video = title.video ?? { status: "none" };

  const tabHasError = (t) => t.fields.some((f) => errors[f.split(".")[0]]);

  const submit = form.handleSubmit(
    async (values) => {
      await onSave(title.id, fromFormValues(values));
      onClose();
    },
    // Jump to the first tab holding an error, so it is never hidden.
    (errs) => setTab((TABS.find((t) => t.fields.some((f) => errs[f.split(".")[0]])) ?? TABS[0]).id),
  );

  const footer = (
    <div className="flex items-center justify-end gap-3">
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button onClick={submit} loading={isSubmitting} disabled={!isDirty}>Save changes</Button>
    </div>
  );

  return (
    <Modal isOpen onClose={onClose} title={title.title} size="lg" footer={footer} dismissable={!isSubmitting}>
      {/* Video Summary */}
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-white/10 bg-surface-card/60 p-4 text-xs text-text-muted">
        <StatusChip map={VIDEO_STATUS} value={video.status} />
        {video.fileName && <span className="truncate">{video.fileName}</span>}
        {video.size > 0 && <span>{formatBytes(video.size)}</span>}
        {video.duration > 0 && <span>{formatDuration(video.duration)}</span>}
        {video.height > 0 && <span>{video.height}p source</span>}
      </div>

      <div role="tablist" aria-label="Title sections" className="mb-6 flex gap-1 overflow-x-auto border-b border-white/5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "relative min-h-11 cursor-pointer px-4 text-sm font-bold transition-colors",
              tab === t.id ? "text-brand" : "text-text-muted hover:text-text-primary",
            )}
          >
            {t.label}
            {tabHasError(t) && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-danger align-middle" aria-label="has errors" />}
            {tab === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" />}
          </button>
        ))}
      </div>

      <FormProvider {...form}>
        <form onSubmit={submit} noValidate>
          {tab === "details" && <DetailsFields />}
          {tab === "media" && <MediaFields />}
          {tab === "credits" && <CreditsFields />}
          {tab === "access" && <AccessFields videoReady={video.status === "ready"} />}
        </form>
      </FormProvider>
    </Modal>
  );
}
