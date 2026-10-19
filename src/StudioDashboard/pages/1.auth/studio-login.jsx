/* Studio Login */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import AuthCard from "@/StudioDashboard/components/auth/AuthCard";
import StudioSplash from "@/StudioDashboard/components/auth/StudioSplash";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useAuth } from "@/store/context/AuthContext";
import { useStudioPage } from "@/StudioDashboard/lib/useStudioPage";
import { studioLoginSchema } from "./schemas";

// The admin door, kept apart from the member login so 2FA and rate limiting
// can attach here alone when the backend lands.
export default function StudioLoginPage() {
  const { admin, signIn } = useAuth();
  useStudioPage();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");
  // Holds the page through the welcome, which starts before the redirect.
  const [entering, setEntering] = useState(false);
  const [welcome, setWelcome] = useState(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(studioLoginSchema),
  });

  if (welcome) return <StudioSplash motion="turn" message={welcome.name ? `Welcome, ${welcome.name}` : "Welcome"} />;
  // Already signed in (and not mid-welcome): straight into the Studio.
  if (admin && !entering) return <Navigate to="/studio" replace />;

  const onSubmit = async (values) => {
    setServerError("");
    setEntering(true);
    try {
      const user = await signIn(values);
      // A short welcome: the orbit turns once, then the Studio opens.
      setWelcome(user);
      // Reduced motion skips most of the wait. Then return to the page that bounced here, if any.
      const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => navigate(location.state?.from?.pathname ?? "/studio", { replace: true }), still ? 300 : 1300);
    } catch (err) {
      setEntering(false);
      setServerError(err.message);
    }
  };

  return (
    <AuthCard
      title="Studio"
      subtitle="Admin sign in for The Artistry360 Studio Dashboard"
      footer={<Link to="/" className="font-bold text-text-primary hover:text-brand">Back to the website</Link>}
    >
      {/* Sign-in Form: zod checks the fields; a server error shows above the button. */}
      <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Email Address" type="email" autoComplete="username" input={register("email")} error={errors.email?.message} />
        <Field label="Password" type="password" autoComplete="current-password" input={register("password")} error={errors.password?.message} />
        {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">Enter the Studio</Button>
      </form>
    </AuthCard>
  );
}
