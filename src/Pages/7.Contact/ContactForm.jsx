import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Icon } from "@iconify/react";

const ContactForm = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Formik configuration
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

      // Hide success message after 5 seconds
      setTimeout(() => {
        setIsSubmitted(false);
      }, 5000);
    },
  });

  return (
    <div className="w-full">
      {/* Form Container with Glassmorphism */}
      <div className="w-full bg-[#111111]/70 backdrop-blur-2xl border border-gray-800 p-8 md:p-10 rounded-3xl shadow-2xl relative overflow-hidden">
        {/* Decorative ambient gradient blobs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#f67d12] rounded-full mix-blend-screen filter blur-[128px] opacity-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-900 rounded-full mix-blend-screen filter blur-[128px] opacity-20 pointer-events-none"></div>

        {/* Success Message Banner */}
        {isSubmitted && (
          <div className="relative z-10 w-full bg-[#f67d12]/20 backdrop-blur-sm border border-[#f67d12] rounded-xl text-white px-6 py-4 mb-8 flex items-start gap-4 shadow-lg animate-pulse">
            <Icon
              icon="mdi:checkbox-marked-circle-outline"
              className="w-6 h-6 text-[#f67d12] shrink-0 mt-0.5"
            />
            <div>
              <p className="font-bold tracking-widest uppercase text-sm text-[#f67d12]">
                Message Sent Successfully
              </p>
              <p className="text-xs text-gray-300 mt-1">
                Thank you for reaching out. We will get back to you shortly.
              </p>
            </div>
          </div>
        )}

        {/* Form Fields container */}
        <form
          className="relative z-10 w-full flex flex-col gap-6"
          onSubmit={formik.handleSubmit}
        >
          {/* Row 1: First Name, Last Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col relative">
              <label
                htmlFor="firstName"
                className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 pl-1"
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
                className={`w-full bg-[#0a0a0a]/50 text-white placeholder-gray-600 border ${formik.touched.firstName && formik.errors.firstName ? "border-red-500/50 focus:border-red-500" : "border-gray-800 focus:border-[#f67d12]/70"} rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 ${formik.touched.firstName && formik.errors.firstName ? "focus:ring-red-500/50" : "focus:ring-[#f67d12]/50"} transition-all`}
              />
              {formik.touched.firstName && formik.errors.firstName ? (
                <div className="text-red-400 text-xs mt-1.5 font-bold flex items-center gap-1 pl-1">
                  <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />{" "}
                  {formik.errors.firstName}
                </div>
              ) : null}
            </div>

            <div className="flex flex-col relative">
              <label
                htmlFor="lastName"
                className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 pl-1"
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
                className={`w-full bg-[#0a0a0a]/50 text-white placeholder-gray-600 border ${formik.touched.lastName && formik.errors.lastName ? "border-red-500/50 focus:border-red-500" : "border-gray-800 focus:border-[#f67d12]/70"} rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 ${formik.touched.lastName && formik.errors.lastName ? "focus:ring-red-500/50" : "focus:ring-[#f67d12]/50"} transition-all`}
              />
              {formik.touched.lastName && formik.errors.lastName ? (
                <div className="text-red-400 text-xs mt-1.5 font-bold flex items-center gap-1 pl-1">
                  <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />{" "}
                  {formik.errors.lastName}
                </div>
              ) : null}
            </div>
          </div>

          {/* Row 2: Email Address */}
          <div className="flex flex-col relative">
            <label
              htmlFor="email"
              className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 pl-1"
            >
              Email Address
            </label>
            <div className="relative">
              <Icon
                icon="mdi:email-outline"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5 pointer-events-none"
              />
              <input
                id="email"
                name="email"
                type="email"
                placeholder="johndoe@example.com"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.email}
                className={`w-full bg-[#0a0a0a]/50 text-white placeholder-gray-600 border ${formik.touched.email && formik.errors.email ? "border-red-500/50 focus:border-red-500" : "border-gray-800 focus:border-[#f67d12]/70"} rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:ring-1 ${formik.touched.email && formik.errors.email ? "focus:ring-red-500/50" : "focus:ring-[#f67d12]/50"} transition-all`}
              />
            </div>
            {formik.touched.email && formik.errors.email ? (
              <div className="text-red-400 text-xs mt-1.5 font-bold flex items-center gap-1 pl-1">
                <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />{" "}
                {formik.errors.email}
              </div>
            ) : null}
          </div>

          {/* Row 3: Subject */}
          <div className="flex flex-col relative">
            <label
              htmlFor="subject"
              className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 pl-1"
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
              className={`w-full bg-[#0a0a0a]/50 text-white placeholder-gray-600 border ${formik.touched.subject && formik.errors.subject ? "border-red-500/50 focus:border-red-500" : "border-gray-800 focus:border-[#f67d12]/70"} rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 ${formik.touched.subject && formik.errors.subject ? "focus:ring-red-500/50" : "focus:ring-[#f67d12]/50"} transition-all`}
            />
            {formik.touched.subject && formik.errors.subject ? (
              <div className="text-red-400 text-xs mt-1.5 font-bold flex items-center gap-1 pl-1">
                <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />{" "}
                {formik.errors.subject}
              </div>
            ) : null}
          </div>

          {/* Row 4: Your message */}
          <div className="flex flex-col mb-2 relative">
            <label
              htmlFor="message"
              className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 pl-1"
            >
              Your Message
            </label>
            <textarea
              id="message"
              name="message"
              placeholder="Tell us what you're looking for..."
              rows="5"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.message}
              className={`w-full bg-[#0a0a0a]/50 text-white placeholder-gray-600 border ${formik.touched.message && formik.errors.message ? "border-red-500/50 focus:border-red-500" : "border-gray-800 focus:border-[#f67d12]/70"} rounded-xl px-4 py-4 focus:outline-none focus:ring-1 ${formik.touched.message && formik.errors.message ? "focus:ring-red-500/50" : "focus:ring-[#f67d12]/50"} transition-all resize-y`}
            ></textarea>
            {formik.touched.message && formik.errors.message ? (
              <div className="text-red-400 text-xs mt-1.5 font-bold flex items-center gap-1 pl-1">
                <Icon icon="mdi:alert-circle-outline" className="w-3 h-3" />{" "}
                {formik.errors.message}
              </div>
            ) : null}
          </div>

          {/* Submit Button */}
          <div className="w-full mt-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center cursor-pointer gap-2 px-8 py-4 bg-linear-to-r from-[#f67d12] to-[#ff9e44] hover:to-[#f67d12] text-black rounded-xl font-bold text-sm tracking-widest uppercase shadow-[0_0_20px_rgba(246,125,18,0.4)] hover:shadow-[0_0_30px_rgba(246,125,18,0.7)] transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <span>Send Message</span>
              <Icon icon="mdi:send-outline" className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactForm;
