/* My Account */
import { useState } from "react";
import { CircleUserRound, KeyRound } from "lucide-react";

import PasswordField from "@/components/dashboard/PasswordField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { roleLabel } from "@/StudioDashboard/lib/roles";
import { useAuth } from "@/store/context/AuthContext";
import { useChangePassword, useUpdateProfile } from "@/store/tanstackStore/queries/admin";
import { notify } from "@/store/tanstackStore/notices";
import SettingSection from "./SettingSection";

const MIN = 12;

// The server's field errors, else its message under the form.
const errorsOf = (error) => ({ fields: error?.details?.fieldErrors ?? {}, message: error?.details?.fieldErrors ? "" : error?.message ?? "" });

/** Your name and sign-in email. A new email asks for your password first. */
function Profile() {
  const { admin, updateAdmin } = useAuth();
  const update = useUpdateProfile();
  const [name, setName] = useState(admin.name);
  const [email, setEmail] = useState(admin.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const emailChanged = email.trim().toLowerCase() !== admin.email;
  const changed = name.trim() !== admin.name || emailChanged;
  const { fields, message } = errorsOf(update.error);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await update.mutateAsync({ name: name.trim(), ...(emailChanged ? { email: email.trim(), currentPassword } : {}) });
      updateAdmin(user);
      setCurrentPassword("");
      notify(emailChanged ? "Saved. Sign in with your new email from now on." : "Saved.", { tone: "success" });
    } catch {
      // Shown in the form.
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Field label="Name" autoComplete="name" input={{ value: name, onChange: (e) => setName(e.target.value) }} error={fields.name?.[0]} />
        <Field label="Email (you sign in with it)" type="email" autoComplete="email" input={{ value: email, onChange: (e) => setEmail(e.target.value) }} error={fields.email?.[0]} />
        {emailChanged && (
          <PasswordField label="Your password, to change your email" value={currentPassword} onChange={setCurrentPassword} error={fields.currentPassword?.[0]} />
        )}
        <Field label="Role" input={{ value: roleLabel(admin.role), readOnly: true }} hint="A Super Admin changes roles, in Team below." />
      </div>
      {message && <p role="alert" className="text-sm font-semibold text-danger">{message}</p>}
      <div className="flex justify-end">
        <Button type="submit" loading={update.isPending} disabled={!changed || !name.trim() || (emailChanged && !currentPassword)}>Save</Button>
      </div>
    </form>
  );
}

/** A new password after the current one. Your other devices are signed out; this one stays. */
function Password() {
  const change = useChangePassword();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [open, setOpen] = useState(false);
  const { fields, message } = errorsOf(change.error);
  const mismatch = again && next !== again;

  const reset = () => {
    setCurrent("");
    setNext("");
    setAgain("");
    change.reset();
  };
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { signedOutDevices } = await change.mutateAsync({ currentPassword: current, newPassword: next });
      reset();
      setOpen(false);
      notify(signedOutDevices ? `Password changed. ${signedOutDevices === 1 ? "Your other device was" : `Your ${signedOutDevices} other devices were`} signed out.` : "Password changed.", { tone: "success" });
    } catch {
      // Shown in the form.
    }
  };

  if (!open) {
    return (
      <Button variant="ghost" onClick={() => setOpen(true)} className="self-start">
        <KeyRound className="h-4 w-4" aria-hidden="true" /> Change password
      </Button>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <PasswordField label="Current password" value={current} onChange={setCurrent} error={fields.currentPassword?.[0]} autoFocus />
        <PasswordField label="New password" value={next} onChange={setNext} autoComplete="new-password" error={fields.newPassword?.[0]} hint={`At least ${MIN} characters.`} />
        <PasswordField label="New password again" value={again} onChange={setAgain} autoComplete="new-password" error={mismatch ? "The two don't match." : undefined} />
      </div>
      {message && <p role="alert" className="text-sm font-semibold text-danger">{message}</p>}
      <p className="text-xs text-text-muted">Changing it signs you out on your other devices.</p>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={() => { reset(); setOpen(false); }}>Cancel</Button>
        <Button type="submit" loading={change.isPending} disabled={!current || next.length < MIN || next !== again}>Change password</Button>
      </div>
    </form>
  );
}

export default function AccountSection() {
  return (
    <SettingSection icon={CircleUserRound} title="My account">
      <div className="flex flex-col gap-8">
        <Profile />
        <div className="border-t border-border-subtle pt-6">
          <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-text-secondary">Password</h4>
          <Password />
        </div>
      </div>
    </SettingSection>
  );
}
