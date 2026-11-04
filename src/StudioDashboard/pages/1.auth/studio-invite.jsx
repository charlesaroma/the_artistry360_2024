/* Studio Set Password */
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, Circle } from "lucide-react";

import AuthCard from "@/components/dashboard/AuthCard";
import PasswordField from "@/components/dashboard/PasswordField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import PageLoader from "@/components/ui/PageLoader";
import { useAuth } from "@/store/context/AuthContext";
import { useStaffLink } from "@/store/tanstackStore/queries/admin";
import { useStudioPage } from "@/StudioDashboard/lib/useStudioPage";

const MIN = 12;

/**
 * /studio/invite/:token: the link a Super Admin sends from Settings › Team,
 * to someone new (they confirm their name) or someone who forgot their
 * password. Setting it signs them straight in. Works once, for 7 days.
 */
export default function StudioInvitePage() {
  useStudioPage();
  const { token } = useParams();
  const link = useStaffLink(token);
  const { admin, acceptStudioLink } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(null);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (link.isLoading) return <PageLoader />;
  if (link.error) {
    return (
      <AuthCard title="This link can't be used" footer={<Link to="/studio/login" className="font-bold text-text-primary hover:text-brand">Go to sign in</Link>}>
        <p className="text-center text-sm text-text-secondary">{link.error.message}</p>
      </AuthCard>
    );
  }

  const { fresh, email, roleLabel } = link.data;
  const shownName = name ?? link.data.name;
  const long = password.length >= MIN;
  const same = password === again;
  const submit = async (e) => {
    e.preventDefault();
    if (!long) return setError(`Use at least ${MIN} characters.`);
    if (!same) return setError("The two passwords don't match.");
    setError("");
    setBusy(true);
    try {
      await acceptStudioLink({ token, password, ...(fresh ? { name: shownName.trim() } : {}) });
      navigate("/studio", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title={fresh ? `Welcome, ${link.data.name.split(" ")[0]}` : "Set a new password"}
      subtitle={fresh ? `You've been added to The Artistry360 Studio as ${roleLabel}. Set a password to come in.` : "Choose a new password for the Studio. Your other devices will be signed out."}
    >
      <form className="flex flex-col gap-6" onSubmit={submit} noValidate>
        {admin && admin.email !== email && (
          <p className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-text-secondary">
            You're signed in here as {admin.name}. Setting this password signs you in as {email} instead.
          </p>
        )}
        <Field label="Email address" input={{ value: email, readOnly: true }} hint="You'll sign in with this address." />
        {fresh && <Field label="Your name" autoComplete="name" input={{ value: shownName, onChange: (e) => setName(e.target.value) }} />}
        <div className="flex flex-col gap-2">
          <PasswordField label="Choose a password" value={password} onChange={setPassword} autoComplete="new-password" autoFocus />
          <p className={`flex items-center gap-2 text-sm ${long ? "text-success" : "text-text-muted"}`}>
            {long ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5" aria-hidden="true" />} At least {MIN} characters
          </p>
        </div>
        <PasswordField label="The same password again" value={again} onChange={setAgain} autoComplete="new-password" error={again && !same ? "The two don't match." : undefined} />
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
        <Button type="submit" loading={busy} disabled={!long || !same || (fresh && !shownName.trim())} className="w-full">{fresh ? "Open the Studio" : "Save and sign in"}</Button>
      </form>
    </AuthCard>
  );
}
