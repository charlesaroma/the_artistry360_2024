/* Organiser Account */
import { useState } from "react";

import PageHeader from "@/components/dashboard/PageHeader";
import PasswordField from "@/components/dashboard/PasswordField";
import PhotoField from "@/components/dashboard/PhotoField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import PageLoader from "@/components/ui/PageLoader";
import { useChangeMyPassword, useMyProfile, useUpdateMyProfile } from "@/store/tanstackStore/queries/organizer";
import { useOrganizerPage } from "@/OrganizerDashboard/lib/useOrganizerPage";

const card = "flex flex-col gap-5 rounded-3xl border border-white/8 bg-surface-card/60 p-5 md:p-6";

function ProfileForm({ profile }) {
  const { save, busy } = useUpdateMyProfile();
  const [values, setValues] = useState({ contactName: profile.contactName, phone: profile.phone, logo: profile.logo });
  const [error, setError] = useState("");
  const dirty = Object.keys(values).some((k) => values[k] !== profile[k]);
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await save(values);
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <form onSubmit={submit} className={card} noValidate>
      <div>
        <h2 className="text-subheading font-bold">{profile.orgName}</h2>
        <p className="mt-1 text-sm text-text-muted">Your organisation's name is on your agreement; ask the team to change it. Signed in as {profile.email}.</p>
      </div>
      <PhotoField label="Organisation logo" value={values.logo} onChange={(logo) => setValues((v) => ({ ...v, logo }))} aspect="aspect-square" maxWidth={400} hint="Square. Shown on your campaigns unless a campaign sets its own." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact name" autoComplete="name" input={{ value: values.contactName, onChange: (e) => setValues((v) => ({ ...v, contactName: e.target.value })) }} />
        <Field label="Phone" type="tel" autoComplete="tel" input={{ value: values.phone, onChange: (e) => setValues((v) => ({ ...v, phone: e.target.value })) }} hint="For the team to reach you, and the default payout number." />
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
      <Button type="submit" loading={busy} disabled={!dirty} className="self-start">{dirty ? "Save profile" : "Saved"}</Button>
    </form>
  );
}

function PasswordForm() {
  const { change, busy } = useChangeMyPassword();
  const [pw, setPw] = useState({ current: "", next: "" });
  const [error, setError] = useState("");
  const ready = pw.current && pw.next.length >= 8 && pw.next !== pw.current;
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await change(pw);
      setPw({ current: "", next: "" });
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <form onSubmit={submit} className={card} noValidate>
      <h2 className="text-subheading font-bold">Password</h2>
      <div className="flex max-w-md flex-col gap-5">
        <PasswordField label="Current password" value={pw.current} onChange={(current) => setPw((p) => ({ ...p, current }))} />
        <PasswordField label="New password" value={pw.next} onChange={(next) => setPw((p) => ({ ...p, next }))} autoComplete="new-password" hint="At least 8 characters, different from your current one." />
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
      <Button type="submit" loading={busy} disabled={!ready} className="self-start">Change password</Button>
    </form>
  );
}

export default function OrganizerAccount() {
  useOrganizerPage("Settings");
  const { data: profile, isLoading } = useMyProfile();
  if (isLoading || !profile) return <PageLoader className="min-h-[60vh]" />;
  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader title="Account & settings" description="Manage your organisation profile, contact details, and sign-in." />
      <div className="flex flex-col gap-6">
        <ProfileForm profile={profile} />
        <PasswordForm />
      </div>
    </div>
  );
}
