/* Member Login */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AuthCard from "@/components/auth/AuthCard";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useAuth } from "@/context/AuthContext";
import { loginSchema } from "./schemas";

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await signIn("member", values);
      navigate(location.state?.from?.pathname ?? "/", { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Sign in to vote, follow campaigns and manage your classes"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="font-bold text-text-primary hover:text-brand">Sign up here</Link>
        </>
      }
    >
      <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Email Address" type="email" autoComplete="email" placeholder="Enter your email" input={register("email")} error={errors.email?.message} />
        <Field label="Password" type="password" autoComplete="current-password" placeholder="••••••••" input={register("password")} error={errors.password?.message} />
        <Link to="/forgot-password" className="-mt-3 self-end text-xs font-bold text-brand hover:text-white">
          Forgot password?
        </Link>
        {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">Sign In</Button>
      </form>
    </AuthCard>
  );
}
