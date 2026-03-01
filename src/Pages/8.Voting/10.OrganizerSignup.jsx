import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";

const OrganizerSignup = () => {
  const [step, setStep] = useState(1); // 1 = form, 2 = submitted
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({
    orgName: "",
    contactName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    campaignType: "",
    description: "",
  });
  const [errors, setErrors] = useState({});

  const campaignTypes = [
    "Beauty Pageant",
    "Music Competition",
    "Film Festival",
    "Acting / Theater",
    "School / Education",
    "Sports",
    "Other",
  ];

  const validate = () => {
    const e = {};
    if (!form.orgName.trim()) e.orgName = "Organization name is required";
    if (!form.contactName.trim()) e.contactName = "Contact name is required";
    if (!form.email.includes("@")) e.email = "Enter a valid email address";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    if (form.password.length < 8)
      e.password = "Password must be at least 8 characters";
    if (form.password !== form.confirmPassword)
      e.confirmPassword = "Passwords do not match";
    if (!form.campaignType) e.campaignType = "Select a campaign type";
    if (!agreed) e.agreed = "You must agree to the terms to proceed";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setStep(2);
  };

  const fieldClass = (name) =>
    `w-full bg-surface-primary/60 border ${
      errors[name] ? "border-red-500/60" : "border-border-default"
    } rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-brand/60 transition-colors duration-200`;

  const labelClass =
    "block text-[11px] font-bold uppercase tracking-widest text-text-muted mb-1.5";

  // ─── Success State ───
  if (step === 2) {
    return (
      <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-28 pb-24 flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 z-[-1] pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand/8 rounded-full blur-[120px]"></div>
        </div>
        <div className="w-full max-w-md text-center flex flex-col items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-success/15 border border-success/30 flex items-center justify-center">
            <Icon
              icon="mdi:check-circle-outline"
              className="w-10 h-10 text-success"
            />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold mb-2">
              Application Submitted!
            </h1>
            <p className="text-text-secondary text-sm leading-relaxed max-w-sm mx-auto">
              Thank you,{" "}
              <span className="text-brand font-bold">{form.orgName}</span>! Your
              Campaign Organizer application is under review. The Artistry360
              team will respond within <strong>24–48 hours</strong> via{" "}
              <span className="text-brand">{form.email}</span>.
            </p>
          </div>
          <div className="w-full bg-surface-card/60 border border-border-default rounded-2xl p-5 text-left space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-widest text-text-muted">
              What happens next
            </p>
            {[
              "Admin reviews your application",
              "You receive email with approval decision",
              "Login to your Organizer Dashboard",
              "Create and launch your first campaign",
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-brand/15 border border-brand/30 flex items-center justify-center text-brand text-[10px] font-bold shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <span className="text-text-secondary text-sm">{step}</span>
              </div>
            ))}
          </div>
          <NavLink
            to="/voting"
            className="flex items-center gap-2 px-6 py-2.5 bg-brand/10 hover:bg-brand/20 text-brand border border-brand/30 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300"
          >
            <Icon icon="mdi:arrow-left" className="w-4 h-4" />
            Back to Campaigns
          </NavLink>
        </div>
      </div>
    );
  }

  // ─── Signup Form ───
  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-28 pb-24 relative z-0 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[500px] h-[500px] bg-brand/6 rounded-full blur-[130px]"></div>
        <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-brand/4 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6">
        {/* ─── Header ─── */}
        <div className="text-center mb-10">
          <div className="flex items-center gap-3 justify-center mb-4">
            <span className="w-8 h-px bg-brand"></span>
            <p className="text-brand text-xs font-bold tracking-widest uppercase">
              Campaign Organizer
            </p>
            <span className="w-8 h-px bg-brand"></span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
            Register Your{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-amber-300">
              Organization
            </span>
          </h1>
          <p className="text-text-secondary text-sm leading-relaxed max-w-md mx-auto">
            Create an organizer account to launch and manage voting campaigns on
            the Artistry360 platform. All applications are reviewed within 24–48
            hours.
          </p>
        </div>

        {/* ─── Platform Info Chips ─── */}
        <div className="flex flex-wrap gap-3 justify-center mb-10">
          {[
            { icon: "mdi:shield-check-outline", text: "40% platform fee" },
            { icon: "mdi:cash-multiple", text: "PesaPal payouts" },
            { icon: "mdi:account-clock-outline", text: "Manual approval" },
            { icon: "mdi:vote-outline", text: "Up to 3 active campaigns" },
          ].map((chip) => (
            <div
              key={chip.text}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-card/60 border border-border-default rounded-full text-[11px] text-text-muted"
            >
              <Icon icon={chip.icon} className="w-3.5 h-3.5 text-brand" />
              {chip.text}
            </div>
          ))}
        </div>

        {/* ─── Form Card ─── */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-surface-card/50 backdrop-blur-sm border border-border-default rounded-3xl p-7 md:p-10 flex flex-col gap-6"
        >
          {/* Organization Details */}
          <div>
            <p className="text-brand text-[11px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <Icon icon="mdi:domain" className="w-4 h-4" />
              Organization Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Organization Name *</label>
                <input
                  name="orgName"
                  value={form.orgName}
                  onChange={handleChange}
                  placeholder="e.g. Miss Tourism Uganda"
                  className={fieldClass("orgName")}
                />
                {errors.orgName && (
                  <p className="text-red-400 text-[10px] mt-1">
                    {errors.orgName}
                  </p>
                )}
              </div>
              <div>
                <label className={labelClass}>Contact Person *</label>
                <input
                  name="contactName"
                  value={form.contactName}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className={fieldClass("contactName")}
                />
                {errors.contactName && (
                  <p className="text-red-400 text-[10px] mt-1">
                    {errors.contactName}
                  </p>
                )}
              </div>
              <div>
                <label className={labelClass}>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@organization.com"
                  className={fieldClass("email")}
                />
                {errors.email && (
                  <p className="text-red-400 text-[10px] mt-1">
                    {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label className={labelClass}>Phone / WhatsApp *</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+256 700 000 000"
                  className={fieldClass("phone")}
                />
                {errors.phone && (
                  <p className="text-red-400 text-[10px] mt-1">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Account Setup */}
          <div>
            <p className="text-brand text-[11px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <Icon icon="mdi:lock-outline" className="w-4 h-4" />
              Account Setup
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Password *</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  className={fieldClass("password")}
                />
                {errors.password && (
                  <p className="text-red-400 text-[10px] mt-1">
                    {errors.password}
                  </p>
                )}
              </div>
              <div>
                <label className={labelClass}>Confirm Password *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  className={fieldClass("confirmPassword")}
                />
                {errors.confirmPassword && (
                  <p className="text-red-400 text-[10px] mt-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Campaign Details */}
          <div>
            <p className="text-brand text-[11px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <Icon icon="mdi:ballot-outline" className="w-4 h-4" />
              Campaign Details
            </p>
            <div className="flex flex-col gap-4">
              <div>
                <label className={labelClass}>Campaign Type *</label>
                <select
                  name="campaignType"
                  value={form.campaignType}
                  onChange={handleChange}
                  className={fieldClass("campaignType")}
                >
                  <option value="">Select campaign type...</option>
                  {campaignTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {errors.campaignType && (
                  <p className="text-red-400 text-[10px] mt-1">
                    {errors.campaignType}
                  </p>
                )}
              </div>
              <div>
                <label className={labelClass}>Brief Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe your organization and the type of campaigns you plan to run..."
                  className={`${fieldClass("description")} resize-none`}
                />
              </div>
            </div>
          </div>

          {/* Terms Agreement */}
          <div className="flex items-start gap-3 p-4 bg-surface-primary/40 border border-border-default rounded-xl">
            <button
              type="button"
              onClick={() => {
                setAgreed((a) => !a);
                if (errors.agreed) setErrors((p) => ({ ...p, agreed: "" }));
              }}
              className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all duration-200 cursor-pointer ${
                agreed
                  ? "bg-brand border-brand"
                  : "border-border-default bg-surface-primary"
              }`}
            >
              {agreed && (
                <Icon
                  icon="mdi:check"
                  className="w-3 h-3 text-surface-primary"
                />
              )}
            </button>
            <p className="text-text-secondary text-xs leading-relaxed">
              I agree to the{" "}
              <NavLink
                to="/voting-terms"
                target="_blank"
                className="text-brand hover:underline"
              >
                Voting Platform Terms & Conditions
              </NavLink>{" "}
              and{" "}
              <NavLink
                to="/user-agreement"
                target="_blank"
                className="text-brand hover:underline"
              >
                User Agreement
              </NavLink>
              . I understand that my organization account requires manual
              approval from the Artistry360 admin team.
            </p>
          </div>
          {errors.agreed && (
            <p className="text-red-400 text-[10px] -mt-4">{errors.agreed}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-4 bg-brand hover:bg-amber-500 text-surface-primary font-bold rounded-xl transition-all duration-300 hover:shadow-[0_8px_24px_rgba(246,125,18,0.4)] text-sm uppercase tracking-widest cursor-pointer"
          >
            <Icon icon="mdi:rocket-launch-outline" className="w-4 h-4" />
            Submit Application
          </button>

          <p className="text-center text-text-disabled text-[11px]">
            Already have an account?{" "}
            <NavLink to="/login" className="text-brand hover:underline">
              Sign in
            </NavLink>
          </p>
        </form>

        {/* Back link */}
        <div className="text-center mt-6">
          <NavLink
            to="/voting"
            className="inline-flex items-center gap-2 text-text-muted hover:text-brand transition-colors text-xs uppercase tracking-widest"
          >
            <Icon icon="mdi:arrow-left" className="w-4 h-4" />
            Back to Campaigns
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default OrganizerSignup;
