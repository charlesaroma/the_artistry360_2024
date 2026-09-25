/* Forgot Password */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";

import AuthCard from "@/components/auth/AuthCard";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { requestPasswordReset } from "@/services/auth/authApi";
import { forgotSchema } from "./schemas";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async ({ email }) => {
    await requestPasswordReset(email);
    setSent(true);
  };

  return (
    <AuthCard
      title="Reset Password"
      subtitle="Enter your email and we will send you a reset link"
      footer={<Link to="/login" className="font-bold text-text-primary hover:text-brand">Back to sign in</Link>}
    >
      {sent ? (
        <p role="status" className="text-center text-text-secondary">
          If an account exists for that address, a reset link is on its way.
        </p>
      ) : (
        <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Field label="Email Address" type="email" autoComplete="email" placeholder="name@example.com" input={register("email")} error={errors.email?.message} />
          <Button type="submit" loading={isSubmitting} className="w-full">Send Reset Link</Button>
        </form>
      )}
    </AuthCard>
  );
}
