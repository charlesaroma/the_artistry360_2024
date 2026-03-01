import apiClient from "./apiClient";

// ─── Contact / Inquiries ───

export const submitContactForm = (formData) =>
  apiClient("/contact", {
    method: "POST",
    body: JSON.stringify(formData),
  });

export const submitPartnerInquiry = (formData) =>
  apiClient("/contact/partner-inquiry", {
    method: "POST",
    body: JSON.stringify(formData),
  });
