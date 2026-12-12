/* Person Form */
import { useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import MultiSelect from "@/StudioDashboard/components/MultiSelect";
import { CREW_ROLES } from "@/utils/streaming";
import { KINDS } from "./personKinds";

/** Add or edit one person on the cast & crew list. Their usual crew jobs fill in the role when they're picked. */
export default function PersonForm({ person, onSubmit, saving, error }) {
  const [name, setName] = useState(person?.name ?? "");
  const [kind, setKind] = useState(person?.kind ?? "crew");
  const [roles, setRoles] = useState(person?.roles ?? []);
  const [missing, setMissing] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return setMissing(true);
    onSubmit({ name: name.trim(), kind, roles: kind === "cast" ? [] : roles });
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field label="Full name" input={{ value: name, onChange: (e) => { setName(e.target.value); setMissing(false); }, maxLength: 80, autoFocus: true }} error={missing ? "Enter a name." : undefined} hint="As it should appear in the credits." />
      <Field label="Works as" options={KINDS} input={{ value: kind, onChange: (e) => setKind(e.target.value) }} />
      {kind !== "cast" && (
        <MultiSelect label="Usual crew roles" value={roles} onChange={setRoles} options={CREW_ROLES} max={6} allowCustom placeholder="Add a role…" hint="The first one fills in the role when they're added to a title's crew. Pick from the list or type your own." />
      )}
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
      <Button type="submit" loading={saving} className="w-full">{person ? "Save changes" : "Add person"}</Button>
    </form>
  );
}
