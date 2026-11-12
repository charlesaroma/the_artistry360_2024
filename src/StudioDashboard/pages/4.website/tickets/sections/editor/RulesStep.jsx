/* Ticket Editor › Checkout and rules step */
import { Plus } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { ticketAgreeQuestions } from "@/store/tanstackStore/queries/admin";
import { MAX_TICKETS_CEILING } from "@/utils/tickets";
import QuestionRow from "../QuestionRow";
import { QUESTION_PRESETS } from "../ticketSchema";

export default function RulesStep() {
  const { register, control, formState: { errors } } = useFormContext();
  const questions = useFieldArray({ control, name: "questions" });
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="questions-title" className="flex flex-col gap-4">
        <div>
          <h3 id="questions-title" className="text-subheading text-text-primary">Questions for buyers</h3>
          <p className="mt-1 text-small text-text-muted">Optional: ask buyers for anything you need to run the event (for example a parent's phone number). Asked once per order; answers appear in the sales list and the CSV.</p>
        </div>
        <div className="flex flex-col gap-4">
          {questions.fields.map((f, i) => <QuestionRow key={f.id} i={i} register={register} control={control} errors={errors} onRemove={() => questions.remove(i)} />)}
        </div>
        {errors.questions?.message && <p role="alert" className="text-xs font-semibold text-danger">{errors.questions.message}</p>}
        {questions.fields.length < 8 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Add</span>
            {QUESTION_PRESETS.filter((p) => !p.agree || ticketAgreeQuestions).map((p) => <Button key={p.label} variant="ghost" onClick={() => questions.append({ ...p.question })}><Plus className="h-4 w-4" aria-hidden="true" /> {p.label}</Button>)}
            <Button variant="ghost" onClick={() => questions.append({ label: "", kind: "text", optionsText: "", required: false })}><Plus className="h-4 w-4" aria-hidden="true" /> Your own</Button>
          </div>
        )}
      </section>

      <section aria-labelledby="rules-title" className="flex flex-col gap-6 border-t border-white/10 pt-8">
        <div>
          <h3 id="rules-title" className="text-subheading text-text-primary">Rules</h3>
          <p className="mt-1 text-small text-text-muted">What buyers agree to.</p>
        </div>
        <Field label="Most tickets in one order" type="number" inputMode="numeric" className="max-w-48" input={register("maxPerOrder")} error={errors.maxPerOrder?.message} hint={`1 to ${MAX_TICKETS_CEILING}.`} />
        <Field label="Terms and house rules (optional)" as="textarea" rows={5} input={register("terms")} error={errors.terms?.message} hint="Refunds, age limits, what not to bring. For young attendees add: All attendants must provide their parent or guardian's consent. Shown on the event page and the receipt. Empty uses the standard terms." />
      </section>
    </div>
  );
}
