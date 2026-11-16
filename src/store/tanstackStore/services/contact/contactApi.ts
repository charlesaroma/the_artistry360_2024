/* Contact Service */
// The public contact form writes here and the Studio reads it (Overview ›
// Recent enquiries). Live: `POST enquiries` (rate limited per IP) and
// `GET/PATCH enquiries` for the Studio (realm: admin)
// (server/src/services/contact/enquiries.mjs).
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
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
  if (!useMockApi) return http.post<{ status: "received"; id: Id }>(routes.enquiries, payload);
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
const admin = { realm: "admin" as const };
export const listEnquiries = ({ signal }: RequestOptions = {}) =>
  !useMockApi
    ? http.getArray<Enquiry>(routes.enquiries, { ...admin, signal })
    : mockApi(() => enquiries.list().sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)), 250, signal);
export const setEnquiryRead = (id: Id, read = true) =>
  !useMockApi ? http.patch<Enquiry>(`${routes.enquiries}/${id}`, { read }, admin) : mockApi(() => enquiries.update(id, { read }));
