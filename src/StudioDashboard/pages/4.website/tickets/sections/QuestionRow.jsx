/* Checkout Question Row */
// One question asked of the buyer: its wording, whether the answer is typed or
// picked from a list, and whether it is required.
import { Trash2 } from "lucide-react";
import { useWatch } from "react-hook-form";

import Field from "@/components/ui/Field";
import { ticketAgreeQuestions } from "@/store/tanstackStore/queries/admin";

export default function QuestionRow({ i, register, control, errors, onRemove }) {
  const kind = useWatch({ control, name: `questions.${i}.kind` });
  const e = errors.questions?.[i];

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,11rem)]">
        <Field label="Question" input={register(`questions.${i}.label`)} error={e?.label?.message} placeholder="e.g. Name for the certificate" />
        <Field label="Answer is" options={[{ value: "text", label: "Typed" }, { value: "choice", label: "Chosen from a list" }, ...(ticketAgreeQuestions || kind === "agree" ? [{ value: "agree", label: "A tick to agree" }] : [])]} input={register(`questions.${i}.kind`)} />
      </div>
      {kind === "choice" && <Field label="Choices (one per line)" as="textarea" rows={4} input={register(`questions.${i}.optionsText`)} error={e?.optionsText?.message} placeholder={"Option one\nOption two"} />}
      <div className="flex items-center justify-between gap-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-small text-text-secondary">
          <input type="checkbox" className="h-4 w-4 cursor-pointer accent-brand" {...register(`questions.${i}.required`)} /> {kind === "agree" ? "Buyers must tick it" : "Buyers must answer"}
        </label>
        <button type="button" onClick={onRemove} aria-label="Remove question" className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
      </div>
    </div>
  );
}
