/* Accept Invite */
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, Circle } from "lucide-react";

import AuthCard from "@/components/dashboard/AuthCard";
import PasswordField from "@/components/dashboard/PasswordField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import PageLoader from "@/components/ui/PageLoader";
import { useAuth } from "@/store/context/AuthContext";
import { useInvite } from "@/store/tanstackStore/queries/organizer";
import { useOrganizerPage } from "@/OrganizerDashboard/lib/useOrganizerPage";

const MIN = 8;

/**
 * /organizer/invite/:token: the link an admin sends once a request is
 * approved. The organiser confirms their name and sets a password; the link
 * works once and expires after 7 days.
 */
export default function AcceptInvitePage() {
  useOrganizerPage("Set up your access");
  const { token } = useParams();
  const invite = useInvite(token);
  const { acceptInvite } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (invite.isLoading) return <PageLoader />;
  if (invite.error) {
    return (
      <AuthCard title="This link can't be used" footer={<Link to="/organizer/login" className="font-bold text-text-primary hover:text-brand">Go to sign in</Link>}>
        <p className="text-center text-sm text-text-secondary">{invite.error.message}</p>
      </AuthCard>
    );
  }

  const contactName = name ?? invite.data.contactName;
  const long = password.length >= MIN;
  const submit = async (e) => {
    e.preventDefault();
    if (!long) return setError(`Use at least ${MIN} characters.`);
    setError("");
    setBusy(true);
    try {
      await acceptInvite({ token, contactName, password });
      navigate("/organizer", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title={`Welcome, ${invite.data.orgName}`} subtitle="Set a password to open your organiser dashboard.">
      <form className="flex flex-col gap-6" onSubmit={submit} noValidate>
        <Field label="Email address" input={{ value: invite.data.email, readOnly: true }} hint="You'll sign in with this address." />
        <Field label="Your name" autoComplete="name" input={{ value: contactName, onChange: (e) => setName(e.target.value) }} />
        <div className="flex flex-col gap-2">
          <PasswordField label="Choose a password" value={password} onChange={setPassword} autoComplete="new-password" autoFocus />
          <p className={`flex items-center gap-2 text-sm ${long ? "text-success" : "text-text-muted"}`}>
            {long ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5" aria-hidden="true" />} At least {MIN} characters
          </p>
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
        <Button type="submit" loading={busy} disabled={!long} className="w-full">Open my dashboard</Button>
      </form>
    </AuthCard>
  );
}
