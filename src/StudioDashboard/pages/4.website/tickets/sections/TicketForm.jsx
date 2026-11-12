/* Ticket Form */
// Post any kind of ticketed event (premiere, camp, concert, workshop, fundraiser), one
// short step at a time in a pop-up, like the film upload: Event, Date and place, Options
// (the prices), Access codes (only when some option needs one), Rules, Review. A live
// preview of the ticket sits beside the form (behind a toggle on phones).
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";

import WizardStepper from "@/components/dashboard/WizardStepper";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { eventTicketCodes, eventTicketLink, newsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { matchTicketForEvent } from "@/utils/tickets";
import BasicsStep from "./editor/BasicsStep";
import CodesStep from "./editor/CodesStep";
import OptionsStep from "./editor/OptionsStep";
import PreviewPane from "./editor/PreviewPane";
import ReviewStep from "./editor/ReviewStep";
import RulesStep from "./editor/RulesStep";
import WhenWhereStep from "./editor/WhenWhereStep";
import { fromTicketForm, ticketSchema, toTicketForm } from "./ticketSchema";

const FORM_ID = "ticket-form";

const STEPS = {
  basics: { label: "Event", title: "The basics", text: "What people will see first, on the list and on the event's page." },
  when: { label: "Date & place", title: "Date and place", text: "When and where it happens." },
  options: { label: "Options", title: "Ticket options and prices", text: "Each option is something a buyer can choose." },
  codes: { label: "Access codes", title: "Access codes", text: "The codes that let people buy the code-only options." },
  rules: { label: "Rules", title: "Checkout and rules", text: "What you ask buyers, and what they agree to." },
  review: { label: "Review", title: "Review and publish", text: "A last look, then choose whether it is live." },
};

const OPTION_FIELDS = ["name", "priceUGX", "seats", "perk", "onSaleFrom", "onSaleUntil"];
const BASICS_FIELDS = ["title", "category", "organizer", "description", "image"];
const WHEN_FIELDS = ["startsAt", "endsAt", "venue"];
const RULES_FIELDS = ["questions", "maxPerOrder", "terms"];

/** The fields to check before leaving a step. */
function fieldsOf(key, types = []) {
  if (key === "basics") return BASICS_FIELDS;
  if (key === "when") return WHEN_FIELDS;
  if (key === "options") return types.length ? types.flatMap((_, i) => OPTION_FIELDS.map((f) => `types.${i}.${f}`)) : ["types"];
  if (key === "codes") return types.map((_, i) => `types.${i}.accessCodes`);
  if (key === "rules") return RULES_FIELDS;
  return [];
}

/** The earliest step that has an error, so a failed save takes you to it. */
function stepOfErrors(errors) {
  if (BASICS_FIELDS.some((k) => errors[k])) return "basics";
  if (WHEN_FIELDS.some((k) => errors[k])) return "when";
  if (errors.types) {
    if (errors.types.message || errors.types.root) return "options";
    const rows = Object.values(errors.types).filter((x) => x && typeof x === "object");
    if (rows.some((r) => OPTION_FIELDS.some((f) => r[f]))) return "options";
    if (rows.some((r) => r.accessCodes)) return "codes";
    return "options";
  }
  if (RULES_FIELDS.some((k) => errors[k])) return "rules";
  return null;
}

// `prefill` starts a new ticket from something else (an article): it fills the form, nothing more.
export default function TicketForm({ event, prefill, onSave, onCancel }) {
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const form = useForm({ resolver: zodResolver(ticketSchema), defaultValues: { ...toTicketForm(event), ...(event ? {} : prefill) }, mode: "onTouched" });
  const types = useWatch({ control: form.control, name: "types" }) ?? [];
  const status = useWatch({ control: form.control, name: "status" });

  // The steps: Access codes only appears once some option needs one.
  const keys = ["basics", "when", "options", ...(eventTicketCodes && types.some((t) => t.restricted) ? ["codes"] : []), "rules", "review"];
  const [stepKey, setStepKey] = useState("basics");
  const [visited, setVisited] = useState(() => new Set(["basics"]));
  const current = keys.includes(stepKey) ? stepKey : "options";
  const idx = keys.indexOf(current);
  const last = idx === keys.length - 1;
  const [preview, setPreview] = useState(false); // phones: show the preview instead of the step
  const [confirmClose, setConfirmClose] = useState(false);

  // Optional: the news event this ticket is for. A ticket belongs to one article; choosing another moves it.
  const articles = useCollection(newsResource);
  const linkedArticle = event ? articles.items.find((a) => a.ticketEventId === event.id) : null;
  const [chosenArticle, setChosenArticle] = useState(null); // null = untouched
  const articleId = chosenArticle ?? linkedArticle?.id ?? "";

  // Optional: make the News & Events post for this ticket. Offered while the ticket has no post yet (a post
  // already linked, picked above, or matched by title and day means there is nothing to create).
  const [makePost, setMakePost] = useState(false);
  const hasPost = Boolean(articleId) || (event && articles.items.some((a) => a.category === "Event" && matchTicketForEvent(a, [event], { drafts: true })));
  const eventPost = hasPost ? null : { value: makePost, onChange: setMakePost };
  const newsLink = eventTicketLink && articles.items.length > 0
    ? {
        value: articleId,
        onChange: setChosenArticle,
        options: [
          { value: "", label: "No news event" },
          ...articles.items
            .filter((a) => a.category === "Event" || a.id === linkedArticle?.id)
            .map((a) => ({ value: a.id, label: `${a.title} · ${a.date}${a.ticketEventId && a.ticketEventId !== event?.id ? " · its current ticket moves here" : ""}` })),
        ],
      }
    : null;

  const go = (key) => {
    setStepKey(key);
    setVisited((v) => new Set(v).add(key));
    setPreview(false);
    setProblem("");
  };

  const next = async () => {
    if (fieldsOf(current, form.getValues("types")).length === 0 || (await form.trigger(fieldsOf(current, form.getValues("types"))))) go(keys[idx + 1]);
    else setProblem("Some fields need attention. They are marked in red.");
  };

  const save = form.handleSubmit(
    async (values) => {
      setSaving(true);
      setProblem("");
      try {
        await onSave(fromTicketForm(values), eventTicketLink ? articleId : undefined, makePost && !hasPost);
      } catch (e) {
        setProblem(e?.message || "That did not save. Try again.");
        setSaving(false);
      }
    },
    (errors) => {
      const key = stepOfErrors(errors);
      if (key && keys.includes(key)) go(key);
      setProblem(`Some fields need attention${key ? ` in ${STEPS[key].label}` : ""}. They are marked in red.`);
    },
  );

  const dirty = form.formState.isDirty || chosenArticle !== null || makePost;
  const requestClose = () => (dirty ? setConfirmClose(true) : onCancel());

  const footer = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button variant="ghost" onClick={() => go(keys[idx - 1])} disabled={idx === 0 || saving}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
      </Button>
      <p role="alert" className="order-last min-w-0 basis-full text-sm font-semibold text-danger sm:order-none sm:basis-0 sm:flex-1">{problem}</p>
      <div className="flex flex-wrap gap-3">
        <Button variant="ghost" onClick={requestClose} disabled={saving}>Cancel</Button>
        {!last && event && <Button variant="ghost" onClick={save} loading={saving}>Save changes</Button>}
        {last ? (
          <Button onClick={save} loading={saving}>{event ? "Save changes" : status === "On sale" ? "Post and go on sale" : "Save ticket"}</Button>
        ) : (
          <Button onClick={next} disabled={saving}>Next <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
        )}
      </div>
    </div>
  );

  const info = STEPS[current];
  return (
    <>
      <Modal isOpen onClose={requestClose} title={event ? `Edit ${event.title}` : "Post a ticket"} size="xl" dismissable={!saving} footer={footer}>
        <FormProvider {...form}>
          <WizardStepper
            steps={keys.map((k) => STEPS[k].label)}
            current={idx}
            canJump={(i) => Boolean(event) || visited.has(keys[i])}
            onJump={(i) => go(keys[i])}
            label="Ticket steps"
          />

          {/* Phones have no room for the preview beside the form: switch between them. */}
          <div role="tablist" aria-label="Show" className="mb-5 flex w-fit gap-1 rounded-full border border-white/10 p-0.5 lg:hidden">
            {[{ id: false, label: "Edit" }, { id: true, label: "Preview" }].map((t) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={preview === t.id}
                onClick={() => setPreview(t.id)}
                className={cn("min-h-9 cursor-pointer rounded-full px-4 text-xs font-bold transition-colors", preview === t.id ? "bg-brand text-black" : "text-text-muted hover:text-text-primary")}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
            <form
              id={FORM_ID}
              noValidate
              onSubmit={(e) => { e.preventDefault(); if (last) save(); else next(); }}
              className={cn("flex min-w-0 flex-col gap-6", preview && "hidden lg:flex")}
            >
              <header>
                <h3 className="text-subheading text-text-primary">{info.title}</h3>
                <p className="mt-1 text-small text-text-muted">{info.text}</p>
              </header>
              {current === "basics" && <BasicsStep newsLink={newsLink} eventPost={eventPost} />}
              {current === "when" && <WhenWhereStep />}
              {current === "options" && <OptionsStep />}
              {current === "codes" && <CodesStep event={event} />}
              {current === "rules" && <RulesStep />}
              {current === "review" && <ReviewStep onGo={go} />}
            </form>

            <aside className={cn("min-w-0 lg:sticky lg:top-0 lg:self-start", !preview && "hidden lg:block")}>
              <PreviewPane />
            </aside>
          </div>
        </FormProvider>
      </Modal>

      <Modal isOpen={confirmClose} onClose={() => setConfirmClose(false)} title="Close without saving?" size="sm">
        <p className="mb-6 text-sm text-text-secondary">What you typed will be lost.</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => setConfirmClose(false)} className="flex-1">Keep editing</Button>
          <Button variant="ghost" onClick={onCancel} className="flex-1">Discard</Button>
        </div>
      </Modal>
    </>
  );
}
