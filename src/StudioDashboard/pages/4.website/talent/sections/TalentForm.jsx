/* Talent Form */
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeOff, Globe } from "lucide-react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import CreatableSelect from "@/StudioDashboard/components/CreatableSelect";
import MultiSelect from "@/StudioDashboard/components/MultiSelect";
import { MAX_TALENT_PHOTOS, talentPhotos, useAddOption, useOptionLists } from "@/store/tanstackStore/queries/admin";
import PhotoField from "@/components/dashboard/PhotoField";
import PhotosField from "@/components/dashboard/PhotosField";
import { AVAILABILITY, EXPERIENCE, SKILL_SUGGESTIONS, groupOf } from "@/utils/talent";
import { EMPTY_TALENT, talentSchema, toFormValues } from "./talentSchema";

const asOptions = (list) => list.map((v) => ({ value: v, label: v }));

function Section({ title, note, children }) {
  return (
    <fieldset className="flex flex-col gap-5 border-t border-border-default pt-6 first:border-0 first:pt-0">
      <legend className="float-left mb-1 w-full">
        <span className="block text-sm font-bold text-text-primary">{title}</span>
        {note && <span className="mt-0.5 flex items-center gap-1.5 text-xs text-text-muted">{note}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

/**
 * Add or edit one talent. Grouped dropdowns for disciplines, skills and
 * languages; photos by upload or link. Public and private fields are marked,
 * and the private ones never leave the Studio.
 */
export default function TalentForm({ talent, onSubmit, saving, serverError }) {
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(talentSchema),
    defaultValues: talent ? toFormValues(talent) : EMPTY_TALENT,
  });
  const primaryRole = useWatch({ control, name: "primaryRole" });
  // Editable lists: a missing discipline, location or language is added from here.
  const { disciplineGroups, bases, languages } = useOptionLists();
  const addDiscipline = useAddOption("disciplines");
  const addBase = useAddOption("bases");
  const addLanguage = useAddOption("languages");
  const roleGroups = disciplineGroups.map((g) => ({ label: g.label, options: asOptions(g.roles) }));
  const bioLength = useWatch({ control, name: "shortBio" })?.length ?? 0;

  // The main discipline's skills come first in the list.
  const own = groupOf(primaryRole, disciplineGroups);
  // Put the skill suggestions for the main discipline's group first.
  const skillGroups = Object.entries(SKILL_SUGGESTIONS)
    .sort(([a], [b]) => (a === own ? -1 : b === own ? 1 : 0))
    .map(([label, options]) => ({ label, options }));

  // Wire a MultiSelect or PhotoField to the form, to keep the fields below short.
  const multi = (name, props) => (
    <Controller name={name} control={control} render={({ field }) => (
      <MultiSelect value={field.value} onChange={field.onChange} error={errors[name]?.message} {...props} />
    )} />
  );
  const photo = (name, props) => (
    <Controller name={name} control={control} render={({ field }) => (
      <PhotoField value={field.value} onChange={field.onChange} error={errors[name]?.message} {...props} />
    )} />
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <Section title="Identity" note={<><EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Only the first name and talent ID appear on the website.</>}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="First name (public)" autoComplete="off" input={register("firstName")} error={errors.firstName?.message} />
          <Field label="Surname (private)" autoComplete="off" input={register("lastName")} error={errors.lastName?.message} />
        </div>
      </Section>

      <Section title="Craft">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Controller name="primaryRole" control={control} render={({ field }) => (
            <CreatableSelect label="Main discipline" noun="discipline" value={field.value} onChange={field.onChange} groups={roleGroups} onCreate={addDiscipline} error={errors.primaryRole?.message} />
          )} />
          <Field label="Experience" options={asOptions(EXPERIENCE)} input={register("experience")} error={errors.experience?.message} />
        </div>
        {/* Other disciplines leave out the one already chosen as main. */}
        {multi("otherRoles", { label: "Other disciplines", groups: disciplineGroups.map((g) => ({ label: g.label, options: g.roles.filter((r) => r !== primaryRole) })), max: 4, placeholder: "Add a discipline…", onCreate: addDiscipline, noun: "discipline" })}
        {multi("skills", { label: "Skills", groups: skillGroups, max: 10, allowCustom: true, placeholder: "Add a skill…", hint: "Pick from the list or type your own." })}
      </Section>

      <Section title="Details">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Controller name="base" control={control} render={({ field }) => (
            <CreatableSelect label="Based in" noun="location" value={field.value} onChange={field.onChange} options={asOptions(bases)} onCreate={addBase} error={errors.base?.message} />
          )} />
          <Field label="Availability" options={AVAILABILITY} input={register("availability")} error={errors.availability?.message} />
        </div>
        {multi("languages", { label: "Languages", options: languages, max: 6, placeholder: "Add a language…", onCreate: addLanguage, noun: "language" })}
      </Section>

      <Section title="Profile">
        <Field label="Bio" as="textarea" rows={5} input={register("shortBio")} error={errors.shortBio?.message} hint={`${bioLength}/700. Use the first name only.`} />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {photo("profileImg", { label: "Profile photo", aspect: "aspect-square", maxWidth: 600 })}
          {photo("headerImage", { label: "Header photo", aspect: "aspect-[4/5]", maxWidth: 1000, hint: "Portrait. Optional." })}
        </div>
        {talentPhotos && (
          <Controller name="photos" control={control} render={({ field }) => (
            <PhotosField
              label="More photos (poses)"
              value={field.value ?? []}
              onChange={field.onChange}
              max={MAX_TALENT_PHOTOS}
              error={errors.photos?.message ?? errors.photos?.find?.(Boolean)?.message}
              hint={`Different poses. Visitors scroll through them on the profile, after the profile photo. Up to ${MAX_TALENT_PHOTOS}; drag order with the arrows.`}
            />
          )} />
        )}
      </Section>

      <Section title="Private contact" note={<><EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> For the agency only; guests book through the website.</>}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Phone" type="tel" autoComplete="off" input={register("phone")} error={errors.phone?.message} />
          <Field label="Email" type="email" autoComplete="off" input={register("email")} error={errors.email?.message} />
        </div>
      </Section>

      {/* Publish and Save */}
      <div className="flex flex-col gap-4 border-t border-border-default pt-6 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-3 text-sm text-text-primary">
          <input type="checkbox" {...register("published")} className="h-5 w-5 accent-(--color-brand)" />
          <Globe className="h-4 w-4 text-brand" aria-hidden="true" /> Show on the website roster
        </label>
        <Button type="submit" loading={saving}>{talent ? "Save changes" : "Add talent"}</Button>
      </div>
      {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
    </form>
  );
}
