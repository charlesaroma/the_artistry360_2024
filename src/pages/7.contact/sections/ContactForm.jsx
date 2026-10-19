/* Contact Form */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CircleCheck, Send } from "lucide-react";

import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useSendMessage } from "@/store/tanstackStore/queries/site";

const schema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(40, "Keep it under 40 characters"),
  lastName: z.string().trim().min(1, "Last name is required").max(40, "Keep it under 40 characters"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  subject: z.string().trim().min(1, "Subject is required").max(80, "Keep it under 80 characters"),
  message: z.string().trim().min(10, "Tell us a little more (10 characters or more)"),
});

const EMPTY = { firstName: "", lastName: "", email: "", subject: "", message: "" };

export default function ContactForm() {
  const sendMessage = useSendMessage();
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });

  const onSubmit = async ({ firstName, lastName, ...rest }) => {
    setServerError("");
    try {
      // The Studio stores one name, so the two fields are joined.
      await sendMessage.mutateAsync({ name: `${firstName} ${lastName}`, ...rest });
      setSent(true);
      reset(EMPTY);
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="relative w-full">
      {/* Confirmation */}
      {sent && (
        <div role="status" className="mb-5 flex items-center gap-3 rounded-lg border border-brand/40 bg-brand/15 px-4 py-3 text-text-primary">
          <CircleCheck className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand">Message received</p>
            <p className="mt-0.5 text-xs text-text-secondary">
              Online delivery is still being connected. For anything urgent, email theartistry360@gmail.com or call +256 773 897 080.
            </p>
          </div>
        </div>
      )}

      {/* The form stays in place after sending, emptied, so another message can follow. */}
      <form className="flex w-full flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="First Name" autoComplete="given-name" placeholder="John" input={register("firstName")} error={errors.firstName?.message} />
          <Field label="Last Name" autoComplete="family-name" placeholder="Doe" input={register("lastName")} error={errors.lastName?.message} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Email" type="email" autoComplete="email" placeholder="johndoe@example.com" input={register("email")} error={errors.email?.message} />
          <Field label="Subject" placeholder="How can we help?" input={register("subject")} error={errors.subject?.message} />
        </div>
        <Field label="Your Message" as="textarea" rows={4} placeholder="Tell us what you're looking for..." input={register("message")} error={errors.message?.message} />

        {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
        <p className="text-xs text-text-muted">We use your details only to reply. See our <Link to="/privacy" className="font-semibold text-text-secondary underline hover:text-brand">Privacy Policy</Link>.</p>
        <Button type="submit" loading={isSubmitting} className="mt-1 w-full">
          Send Message <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}
