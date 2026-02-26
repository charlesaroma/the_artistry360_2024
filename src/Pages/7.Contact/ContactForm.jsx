// src/Pages/7.Contact/ContactForm.jsx
import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Icon } from "@iconify/react";

const ContactForm = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  // ─── Formik Configuration ───
  const formik = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      email: "",
      subject: "",
      message: "",
    },
    validationSchema: Yup.object({
      firstName: Yup.string()
        .max(20, "Must be 20 characters or less")
        .required("First name is required"),
      lastName: Yup.string()
        .max(20, "Must be 20 characters or less")
        .required("Last name is required"),
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
      subject: Yup.string()
        .max(50, "Must be 50 characters or less")
        .required("Subject is required"),
      message: Yup.string()
        .min(10, "Message must be at least 10 characters")
        .required("Message is required"),
    }),
    onSubmit: (values, { resetForm }) => {
      console.log("Form Values:", values);
      setIsSubmitted(true);
      resetForm();
      setTimeout(() => setIsSubmitted(false), 5000);
    },
  });

  // ─── Shared Input Classes ───
  const inputBase =
    "w-full bg-surface-primary/60 text-text-primary placeholder-text-muted border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 transition-all duration-200";
  const inputNormal =
    "border-border-default focus:border-brand/60 focus:ring-brand/20";
  const inputError =
    "border-red-500/50 focus:border-red-500 focus:ring-red-500/20";

  const getInputClass = (field) =>
    `${inputBase} ${formik.touched[field] && formik.errors[field] ? inputError : inputNormal}`;

  return (
    <div className="w-full relative">
      {/* ─── Success Banner ─── */}
      {isSubmitted && (
        <div className="w-full bg-brand/15 border border-brand/40 rounded-lg text-text-primary px-4 py-3 mb-5 flex items-center gap-3">
          <Icon
            icon="mdi:checkbox-marked-circle-outline"
            className="w-5 h-5 text-brand shrink-0"
          />
          <div>
            <p className="font-bold tracking-widest uppercase text-xs text-brand">
              Message Sent
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5">
              We'll get back to you within 24 hours.
            </p>
          </div>
        </div>
      )}

      {/* ─── Form ─── */}
      <form
        className="w-full flex flex-col gap-4"
        onSubmit={formik.handleSubmit}
      >
        {/* ─── Row 1: First & Last Name ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label
              htmlFor="firstName"
              className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-1.5 pl-0.5"
            >
              First Name
            </label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              placeholder="John"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.firstName}
              className={getInputClass("firstName")}
            />
            {formik.touched.firstName && formik.errors.firstName && (
              <div className="text-red-400 text-[11px] mt-1 font-semibold flex items-center gap-1 pl-0.5">
                <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />
                {formik.errors.firstName}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="lastName"
              className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-1.5 pl-0.5"
            >
              Last Name
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              placeholder="Doe"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.lastName}
              className={getInputClass("lastName")}
            />
            {formik.touched.lastName && formik.errors.lastName && (
              <div className="text-red-400 text-[11px] mt-1 font-semibold flex items-center gap-1 pl-0.5">
                <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />
                {formik.errors.lastName}
              </div>
            )}
          </div>
        </div>

        {/* ─── Row 2: Email & Subject side-by-side ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label
              htmlFor="email"
              className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-1.5 pl-0.5"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="johndoe@example.com"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
              className={getInputClass("email")}
            />
            {formik.touched.email && formik.errors.email && (
              <div className="text-red-400 text-[11px] mt-1 font-semibold flex items-center gap-1 pl-0.5">
                <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />
                {formik.errors.email}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="subject"
              className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-1.5 pl-0.5"
            >
              Subject
            </label>
            <input
              id="subject"
              name="subject"
              type="text"
              placeholder="How can we help?"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.subject}
              className={getInputClass("subject")}
            />
            {formik.touched.subject && formik.errors.subject && (
              <div className="text-red-400 text-[11px] mt-1 font-semibold flex items-center gap-1 pl-0.5">
                <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />
                {formik.errors.subject}
              </div>
            )}
          </div>
        </div>

        {/* ─── Row 3: Message ─── */}
        <div className="flex flex-col">
          <label
            htmlFor="message"
            className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-1.5 pl-0.5"
          >
            Your Message
          </label>
          <textarea
            id="message"
            name="message"
            placeholder="Tell us what you're looking for..."
            rows="4"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.message}
            className={`${getInputClass("message")} resize-y`}
          ></textarea>
          {formik.touched.message && formik.errors.message && (
            <div className="text-red-400 text-[11px] mt-1 font-semibold flex items-center gap-1 pl-0.5">
              <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />
              {formik.errors.message}
            </div>
          )}
        </div>

        {/* ─── Submit Button ─── */}
        <button
          type="submit"
          className="w-full flex items-center justify-center cursor-pointer gap-2 px-6 py-3 bg-brand hover:bg-brand-light text-surface-primary rounded-lg font-bold text-xs tracking-widest uppercase shadow-[0_4px_20px_rgba(246,125,18,0.3)] hover:shadow-[0_8px_30px_rgba(246,125,18,0.4)] transition-all duration-300 mt-1"
        >
          <span>Send Message</span>
          <Icon icon="mdi:send-outline" className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default ContactForm;
