/* Upload Wizard */
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";

import WizardStepper from "@/components/dashboard/WizardStepper";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { titleQueries, titlesResource, typeQueries, typesResource, useCollection } from "@/store/tanstackStore/queries/admin";
import UploadProgress from "@/StudioDashboard/components/UploadProgress";
import { captureFrames, readVideoMeta } from "@/StudioDashboard/lib/media";
import { useUploads } from "@/StudioDashboard/lib/uploads/useUploads";
import AccessFields from "../titleForm/AccessFields";
import CreditsFields from "../titleForm/CreditsFields";
import DetailsFields from "../titleForm/DetailsFields";
import MediaFields from "../titleForm/MediaFields";
import { fromFormValues, titleSchema, toFormValues } from "../titleForm/titleSchema";
import FileDropzone from "./FileDropzone";
import TypesNotice from "./TypesNotice";

const STEPS = ["Video", "Details", "Media", "Credits", "Access"];

// Fields checked before leaving each step; the last step checks everything.
const STEP_FIELDS = [[], ["title", "type", "synopsis", "description", "releaseYear"], [], ["cast", "crew"], []];

// Camera and phone files name themselves ("254B3F75-1230-…", "IMG_4821",
// "VID_20261012_1403", "PXL_…", "DSC0042"): never a title anyone chose.
const MACHINE_NAME = /^(?:[0-9a-f]{8}(?:[-_ ]?[0-9a-f]{4}){3}[-_ ]?[0-9a-f]{12}|(?:img|vid|mvi|dsc|dscn|pxl|mov|gopr|dji|trim|screen[ _-]?recording)[\s_.-]*\d[\w\s.-]*|[\d\s_.-]+)$/i;

/** A readable title from the file name, or "" when the name is machine-made. */
const titleFromFile = (name) => {
  const base = name.replace(/\.[^.]+$/, "").trim();
  if (MACHINE_NAME.test(base)) return "";
  return base.replace(/[-_.]+/g, " ").replace(/\s+/g, " ").trim().replace(/\b\w/g, (c) => c.toUpperCase());
};

/**
 * Pick a file and the transfer starts at once, in the Studio-wide uploads
 * provider; the remaining steps fill in the title while the bytes move.
 * Closing the wizard keeps the draft and leaves the upload running in the dock.
 */
export default function UploadWizard({ isOpen, onClose }) {
  const uploads = useUploads();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [titleId, setTitleId] = useState(null);
  const [frames, setFrames] = useState([]);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  // Why starting the upload failed, in the server's own words.
  const [problem, setProblem] = useState("");
  // Every title needs a type, and the first draft is made the moment a file is picked.
  const types = useCollection(typesResource);
  const noTypes = !types.isLoading && (Boolean(types.error) || types.items.length === 0);
  const defaultType = types.items.find((t) => t.slug === "film") ?? types.items[0];

  const form = useForm({ resolver: zodResolver(titleSchema), defaultValues: toFormValues({}), mode: "onTouched" });
  const upload = titleId ? uploads.uploads[titleId] : null;
  const refresh = () => queryClient.invalidateQueries({ queryKey: titleQueries.all() });

  const handleFile = async (file) => {
    setReading(true);
    setProblem("");
    try {
      const [meta, stills] = await Promise.all([readVideoMeta(file), captureFrames(file)]);
      const name = titleFromFile(file.name);
      // A machine-named file starts as "Untitled video" with an empty Title field,
      // so the Details step asks for a real name before it can be saved.
      const draft = await titlesResource.create({ title: name || "Untitled video", type: defaultType?.id, poster: stills[1] ?? "", backdrop: stills[1] ?? "" });
      form.reset({ ...toFormValues(draft), title: name });
      setFrames(stills);
      setTitleId(draft.id);
      uploads.start({ file, titleId: draft.id, title: name || "Untitled video", meta });
      refresh();
      setStep(1);
    } catch (e) {
      // Without this the wizard stayed on "reading" and nothing said why.
      setProblem(e?.message || "The upload could not start. Try again.");
    } finally {
      setReading(false);
    }
  };

  const next = async () => {
    if (await form.trigger(STEP_FIELDS[step])) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const save = form.handleSubmit(async (values) => {
    setSaving(true);
    await titlesResource.update(titleId, fromFormValues(values));
    refresh();
    setSaving(false);
    finish();
  });

  // Closing early keeps what was typed, as a draft, without validating it.
  const close = async () => {
    if (titleId && form.formState.isDirty) {
      const values = form.getValues();
      await titlesResource.update(titleId, { ...fromFormValues(values), title: values.title || "Untitled", publishStatus: "draft" });
      refresh();
    }
    finish();
  };

  const finish = () => {
    setStep(0);
    setTitleId(null);
    setFrames([]);
    form.reset(toFormValues({}));
    onClose();
  };

  // No footer on the file step: picking a file is the only way forward. Back stops at Details.
  const footer = step > 0 && (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 1}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
      </Button>
      <div className="flex gap-3">
        <Button variant="ghost" onClick={close}>Save draft &amp; close</Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={next}>Next <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
        ) : (
          <Button onClick={save} loading={saving}>Save title</Button>
        )}
      </div>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={close} title="Upload to Streaming" size="lg" dismissable={!reading} footer={footer}>
      {/* Once the upload has a title to attach to, any later step can be reopened. The Video step can't: the file is already sent. */}
      <WizardStepper steps={STEPS} current={step} canJump={(i) => Boolean(titleId) && i > 0} onJump={setStep} label="Upload steps" />

      {/* Step 0: choose the file. The upload starts as soon as it is accepted. */}
      {step === 0 && (noTypes ? (
        <TypesNotice error={types.error} onRetry={() => queryClient.invalidateQueries({ queryKey: typeQueries.all() })} onNavigate={close} />
      ) : (
        <FileDropzone onFile={handleFile} busy={reading} />
      ))}
      {step === 0 && problem && <p role="alert" className="mt-4 text-sm font-semibold text-danger">{problem}</p>}

      {step > 0 && (
        <FormProvider {...form}>
          {/* The running upload stays in view on every later step. */}
          {upload && (
            <div className="mb-8">
              <UploadProgress
                upload={upload}
                onPause={() => uploads.pause(titleId)}
                onResume={() => uploads.resume(titleId)}
                onCancel={() => uploads.cancel(titleId)}
              />
            </div>
          )}
          {/* One form across the steps; each step shows only its own fields. */}
          <form onSubmit={save} noValidate>
            {step === 1 && <DetailsFields />}
            {step === 2 && <MediaFields titleId={titleId} frames={frames} />}
            {step === 3 && <CreditsFields titleId={titleId} />}
            {step === 4 && <AccessFields videoReady={upload?.status === "ready"} />}
          </form>
        </FormProvider>
      )}
    </Modal>
  );
}
