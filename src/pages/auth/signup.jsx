/* Member Sign Up */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";

import AuthCard from "@/components/auth/AuthCard";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useAuth } from "@/context/AuthContext";
import { signupSchema } from "./schemas";

export default function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async ({ firstName, lastName, email, password }) => {
    setServerError("");
    try {
      await signUp({ name: `${firstName} ${lastName}`, email, password });
      navigate("/", { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <AuthCard
      wide
      title="Create an Account"
      subtitle="Join The Artistry360 network to vote and manage your classes"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-text-primary hover:text-brand">Sign in</Link>
        </>
      }
    >
      <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field label="First Name" autoComplete="given-name" input={register("firstName")} error={errors.firstName?.message} />
          <Field label="Last Name" autoComplete="family-name" input={register("lastName")} error={errors.lastName?.message} />
        </div>
        <Field label="Email Address" type="email" autoComplete="email" placeholder="name@example.com" input={register("email")} error={errors.email?.message} />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field label="Password" type="password" autoComplete="new-password" input={register("password")} error={errors.password?.message} />
          <Field label="Confirm Password" type="password" autoComplete="new-password" input={register("confirmPassword")} error={errors.confirmPassword?.message} />
        </div>
        <p className="text-xs text-text-muted">
          By signing up you agree to the{" "}
          <Link to="/user-agreement" className="text-brand hover:underline">User Agreement</Link> and{" "}
          <Link to="/voting-terms" className="text-brand hover:underline">Voting Terms</Link>.
        </p>
        {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">Create Account</Button>
      </form>
    </AuthCard>
  );
}
