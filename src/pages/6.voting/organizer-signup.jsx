/* Campaign Organizer Sign Up */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NavLink } from "react-router-dom";
import { ArrowLeft, Banknote, Building2, Clock, Lock, Rocket, ShieldCheck, Vote } from "lucide-react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { applyAsOrganiser } from "@/services/voting/organisersApi";
import OrganizerSubmitted from "./sections/organizer/OrganizerSubmitted";
import { CAMPAIGN_TYPES, organizerSchema } from "./sections/organizer/organizerSchema";

const CHIPS = [
  { icon: ShieldCheck, text: "40% platform fee" },
  { icon: Banknote, text: "PesaPal payouts" },
  { icon: Clock, text: "Manual approval" },
  { icon: Vote, text: "Up to 3 active campaigns" },
];

function Section({ icon: Glyph, title, children }) {
  return (
    <fieldset>
      <legend className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-brand">
        <Glyph className="h-4 w-4" aria-hidden="true" /> {title}
      </legend>
      {children}
    </fieldset>
  );
}

export default function OrganizerSignupPage() {
  const [submitted, setSubmitted] = useState(null);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(organizerSchema),
    defaultValues: { campaignType: "", description: "", agreed: false },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await applyAsOrganiser(values);
      setSubmitted({ orgName: values.orgName, email: values.email });
    } catch (err) {
      setServerError(err.message);
    }
  };

  if (submitted) return <OrganizerSubmitted {...submitted} />;

  return (
    <div className="relative z-0 min-h-dvh w-full overflow-hidden bg-surface-primary pb-24 pt-28 text-text-primary">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/3 top-0 h-[500px] w-[500px] rounded-full bg-brand/6 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-[300px] w-[300px] rounded-full bg-brand/4 blur-[100px]" />
      </div>

      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        {/* Header */}
        <div className="mb-10 text-center">
          <p className="mb-4 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest text-brand">
            <span className="h-px w-8 bg-brand" /> Campaign Organizer <span className="h-px w-8 bg-brand" />
          </p>
          <h1 className="mb-3 text-3xl font-extrabold tracking-tight md:text-4xl">
            Register Your <span className="bg-linear-to-r from-brand to-brand-light bg-clip-text text-transparent">Organization</span>
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-text-secondary">
            Create an organizer account to run voting campaigns on The Artistry360. Every application is reviewed within 24–48 hours.
          </p>
        </div>

        <ul className="mb-10 flex flex-wrap justify-center gap-3">
          {CHIPS.map(({ icon: Glyph, text }) => (
            <li key={text} className="flex items-center gap-1.5 rounded-full border border-border-default bg-surface-card/60 px-3 py-1.5 text-[11px] text-text-muted">
              <Glyph className="h-3.5 w-3.5 text-brand" aria-hidden="true" /> {text}
            </li>
          ))}
        </ul>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8 rounded-3xl border border-border-default bg-surface-card/50 p-7 backdrop-blur-sm md:p-10">
          <Section icon={Building2} title="Organization Details">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Organization Name *" placeholder="e.g. Miss Tourism Uganda" input={register("orgName")} error={errors.orgName?.message} />
              <Field label="Contact Person *" autoComplete="name" placeholder="Your full name" input={register("contactName")} error={errors.contactName?.message} />
              <Field label="Email Address *" type="email" autoComplete="email" placeholder="you@organization.com" input={register("email")} error={errors.email?.message} />
              <Field label="Phone / WhatsApp *" type="tel" autoComplete="tel" placeholder="+256 700 000 000" input={register("phone")} error={errors.phone?.message} />
            </div>
          </Section>

          <Section icon={Lock} title="Account Setup">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Password *" type="password" autoComplete="new-password" placeholder="Min. 8 characters" input={register("password")} error={errors.password?.message} />
              <Field label="Confirm Password *" type="password" autoComplete="new-password" placeholder="Repeat password" input={register("confirmPassword")} error={errors.confirmPassword?.message} />
            </div>
          </Section>

          <Section icon={Vote} title="Campaign Details">
            <div className="flex flex-col gap-4">
              <Field
                label="Campaign Type *"
                options={[{ value: "", label: "Select campaign type..." }, ...CAMPAIGN_TYPES.map((t) => ({ value: t, label: t }))]}
                input={register("campaignType")}
                error={errors.campaignType?.message}
              />
              <Field label="Brief Description" as="textarea" rows={3} placeholder="Your organization and the campaigns you plan to run..." input={register("description")} error={errors.description?.message} />
            </div>
          </Section>

          {/* Terms */}
          <div>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border-default bg-surface-primary/40 p-4">
              <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-(--color-brand)" aria-invalid={Boolean(errors.agreed) || undefined} {...register("agreed")} />
              <span className="text-xs leading-relaxed text-text-secondary">
                I agree to the{" "}
                <NavLink to="/voting-terms" target="_blank" className="text-brand hover:underline">Voting Platform Terms &amp; Conditions</NavLink> and{" "}
                <NavLink to="/user-agreement" target="_blank" className="text-brand hover:underline">User Agreement</NavLink>. I understand my organization account needs manual approval from The Artistry360 team.
              </span>
            </label>
            {errors.agreed && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{errors.agreed.message}</p>}
          </div>

          {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
          <Button type="submit" loading={isSubmitting} className="w-full">
            <Rocket className="h-4 w-4" aria-hidden="true" /> Submit Application
          </Button>

          <p className="text-center text-[11px] text-text-muted">
            Already have an account? <NavLink to="/login" className="text-brand hover:underline">Sign in</NavLink>
          </p>
        </form>

        <div className="mt-6 text-center">
          <NavLink to="/voting" className="inline-flex min-h-11 items-center gap-2 text-xs uppercase tracking-widest text-text-muted transition-colors hover:text-brand">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Campaigns
          </NavLink>
        </div>
      </div>
    </div>
  );
}
