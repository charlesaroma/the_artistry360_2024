/* Studio Login */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import AuthCard from "@/StudioDashboard/components/auth/AuthCard";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useAuth } from "@/store/context/AuthContext";
import { studioLoginSchema } from "./schemas";

// The admin door, kept apart from the member login so 2FA and rate limiting
// can attach here alone when the backend lands.
export default function StudioLoginPage() {
  const { admin, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(studioLoginSchema),
  });

  if (admin) return <Navigate to="/studio" replace />;

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await signIn(values);
      navigate(location.state?.from?.pathname ?? "/studio", { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <AuthCard
      title="Studio"
      subtitle="Admin sign in for The Artistry360 Studio Dashboard"
      footer={<Link to="/" className="font-bold text-text-primary hover:text-brand">Back to the website</Link>}
    >
      <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Email Address" type="email" autoComplete="username" input={register("email")} error={errors.email?.message} />
        <Field label="Password" type="password" autoComplete="current-password" input={register("password")} error={errors.password?.message} />
        {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">Enter the Studio</Button>
      </form>
    </AuthCard>
  );
}
