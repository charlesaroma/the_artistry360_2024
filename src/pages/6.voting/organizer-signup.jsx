/* Run A Campaign (organiser request) */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NavLink } from "react-router-dom";
import { ArrowLeft, Building2, Send, Trophy } from "lucide-react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useRequestCampaign } from "@/store/tanstackStore/queries/site";
import OrganizerSubmitted from "./sections/organizer/OrganizerSubmitted";
import { HOW_IT_WORKS } from "./sections/organizer/howItWorks";
import { CAMPAIGN_TYPES, CONTESTANT_RANGES, START_OPTIONS, organizerSchema } from "./sections/organizer/organizerSchema";

const optionsOf = (list, placeholder) => [{ value: "", label: placeholder }, ...list.map((v) => ({ value: v, label: v }))];

function Section({ icon: Glyph, title, children }) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand">
        <Glyph className="h-4 w-4" aria-hidden="true" /> {title}
      </legend>
      {children}
    </fieldset>
  );
}

/**
 * Organisers send a request; they never make an account here. The Studio
 * team reviews it, calls them and builds the campaign (docs/10-voting.md).
 */
export default function OrganizerSignupPage() {
  const requestCampaign = useRequestCampaign();
  const [sent, setSent] = useState(null);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(organizerSchema),
    defaultValues: { campaignType: "", campaignName: "", contestants: "", start: "", description: "", agreed: false },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await requestCampaign.mutateAsync(values);
      setSent({ orgName: values.orgName, email: values.email, phone: values.phone });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setServerError(err.message);
    }
  };

  if (sent) return <OrganizerSubmitted {...sent} />;

  return (
    <div className="relative z-0 min-h-dvh w-full overflow-hidden bg-surface-primary section-b page-top text-text-primary">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] rounded-full bg-brand/6 blur-[130px]" />
      </div>

      <div className="shell [--shell-max:68rem]">
        <NavLink to="/voting" className="mb-8 inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted transition-colors hover:text-brand">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voting
        </NavLink>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          {/* ─── Pitch and how it works ─── */}
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand">For organisers</p>
            <h1 className="text-title mb-4">Run a voting campaign with us</h1>
            <p className="mb-8 max-w-md text-sm leading-relaxed text-text-secondary">
              Pageants, awards, festivals and school contests. Tell us about yours and our team sets it up with you.
            </p>

            <ol className="flex flex-col gap-5">
              {HOW_IT_WORKS.map(({ title, text }, i) => (
                <li key={title} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-brand/30 bg-brand/10 text-sm font-bold text-brand">{i + 1}</span>
                  <div>
                    <p className="text-sm font-bold text-text-primary">{title}</p>
                    <p className="text-sm leading-relaxed text-text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mt-8 max-w-md text-sm leading-relaxed text-text-muted">
              Questions about pricing? We'll walk you through everything when we talk, or you can read the{" "}
              <NavLink to="/voting-terms" className="text-text-secondary underline underline-offset-2 transition-colors hover:text-brand">Voting Terms</NavLink>.
            </p>
          </aside>

          {/* ─── Request form ─── */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8 rounded-3xl border border-border-default bg-surface-card/50 p-6 backdrop-blur-sm md:p-9">
            <Section icon={Building2} title="About you">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Organisation" autoComplete="organization" placeholder="e.g. Miss Tourism Uganda" input={register("orgName")} error={errors.orgName?.message} />
                <Field label="Your name" autoComplete="name" placeholder="Full name" input={register("contactName")} error={errors.contactName?.message} />
                <Field label="Email" type="email" autoComplete="email" placeholder="you@organisation.com" input={register("email")} error={errors.email?.message} />
                <Field label="Phone or WhatsApp" type="tel" autoComplete="tel" placeholder="+256 700 000 000" input={register("phone")} error={errors.phone?.message} />
              </div>
            </Section>

            <Section icon={Trophy} title="Your campaign">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Kind of campaign" options={optionsOf(CAMPAIGN_TYPES, "Choose one")} input={register("campaignType")} error={errors.campaignType?.message} />
                <Field label="Campaign name" placeholder="Optional" input={register("campaignName")} error={errors.campaignName?.message} />
                <Field label="How many contestants?" options={optionsOf(CONTESTANT_RANGES, "Roughly")} input={register("contestants")} error={errors.contestants?.message} />
                <Field label="When would you start?" options={optionsOf(START_OPTIONS, "Choose one")} input={register("start")} error={errors.start?.message} />
              </div>
              <Field label="Anything else? (optional)" as="textarea" rows={3} placeholder="Dates, prizes, how winners are chosen…" input={register("description")} error={errors.description?.message} />
            </Section>

            <div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border-default bg-surface-primary/40 p-4">
                <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-(--color-brand)" aria-invalid={Boolean(errors.agreed) || undefined} {...register("agreed")} />
                <span className="text-xs leading-relaxed text-text-secondary">
                  I agree to the{" "}
                  <NavLink to="/voting-terms" target="_blank" className="text-brand hover:underline">Voting Terms</NavLink> and the{" "}
                  <NavLink to="/user-agreement" target="_blank" className="text-brand hover:underline">User Agreement</NavLink>.
                </span>
              </label>
              {errors.agreed && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{errors.agreed.message}</p>}
            </div>

            {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
            <Button type="submit" loading={isSubmitting} className="w-full">
              <Send className="h-4 w-4" aria-hidden="true" /> Send request
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
