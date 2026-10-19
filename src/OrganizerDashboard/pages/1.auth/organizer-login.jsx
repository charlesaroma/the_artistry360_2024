/* Organiser Login */
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import AuthCard from "@/components/dashboard/AuthCard";
import PasswordField from "@/components/dashboard/PasswordField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useAuth } from "@/store/context/AuthContext";
import { useOrganizerPage } from "@/OrganizerDashboard/lib/useOrganizerPage";

const TEAM_WHATSAPP = "https://wa.me/256702404098?text=" + encodeURIComponent("Hello, I need help signing in to my organiser dashboard.");

/**
 * The organiser door. Partners have no public sign-up: an admin approves
 * their request and sends an invite, which sets this password.
 */
export default function OrganizerLoginPage() {
  useOrganizerPage("Sign in");
  const { organizer, signInOrganizer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (organizer && !busy) return <Navigate to="/organizer" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!values.email.trim() || !values.password) return setError("Enter your email and password.");
    setError("");
    setBusy(true);
    try {
      await signInOrganizer(values);
      navigate(location.state?.from?.pathname ?? "/organizer", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title="Organiser dashboard"
      subtitle="For partners running a voting campaign with The Artistry360"
      footer={
        <span className="flex flex-col gap-2">
          <span>No access yet? <Link to="/organizer/signup" className="font-bold text-text-primary hover:text-brand">Request a campaign</Link></span>
          <span>Forgot your password? <a href={TEAM_WHATSAPP} target="_blank" rel="noreferrer" className="font-bold text-text-primary hover:text-brand">Ask the team on WhatsApp</a></span>
        </span>
      }
    >
      <form className="flex flex-col gap-6" onSubmit={submit} noValidate>
        <Field label="Email address" type="email" autoComplete="username" input={{ value: values.email, onChange: (e) => setValues((v) => ({ ...v, email: e.target.value })) }} />
        <PasswordField label="Password" value={values.password} onChange={(password) => setValues((v) => ({ ...v, password }))} />
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
        <Button type="submit" loading={busy} className="w-full">Sign in</Button>
      </form>
    </AuthCard>
  );
}
