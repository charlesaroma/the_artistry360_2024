/* Contact Service */
// The public contact form writes here and the Studio reads it (Overview ›
// Recent enquiries). Live: `POST enquiries` (rate limited per IP) and
// `GET/PATCH enquiries` for the Studio (realm: admin).
import { ApiError, mockApi } from "../api/mock";
import type { Id, RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { Enquiry } from "../types";
import { enquiriesSeed } from "@/data/enquiries";

/** Services only: the Studio overview reads it. */
export const enquiries = createCollection<Enquiry>("enquiries", enquiriesSeed, { idPrefix: "enq" });

interface ContactMessage {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function sendMessage(payload: ContactMessage) {
  return mockApi(() => {
    const { name, email, subject, message } = payload ?? {};
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      throw new ApiError("Please complete every required field.", 422);
    }
    // Keep only known fields: nothing else from the page is stored.
    const entry = enquiries.create({
      name: name.trim(),
      email: email.trim(),
      subject: subject?.trim() || "General enquiry",
      message: message.trim(),
      receivedAt: new Date().toISOString(),
      read: false,
    });
    return { status: "received" as const, id: entry.id };
  }, 600);
}

/* Studio (realm: admin) */
export const listEnquiries = ({ signal }: RequestOptions = {}) =>
  mockApi(() => enquiries.list().sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)), 250, signal);
export const setEnquiryRead = (id: Id, read = true) => mockApi(() => enquiries.update(id, { read }));
