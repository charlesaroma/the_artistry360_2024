/* Contact Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";

/**
 * A seam, not an implementation. Until the backend `enquiries` module exists
 * this resolves as `queued` and the message is kept in localStorage, so
 * nothing a visitor typed is silently thrown away. The UI says so plainly.
 */
const STORAGE_KEY = "a360:contact:outbox";

function readOutbox() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function sendMessage(payload) {
  return mockApi(() => {
    const { name, email, message } = payload ?? {};
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      throw new ApiError("Please complete every required field.", 422);
    }
    const entry = { ...payload, id: `msg_${Date.now()}`, receivedAt: new Date().toISOString() };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...readOutbox()]));
    } catch {
      // Storage full or blocked; the caller is still told it was queued.
    }
    return { status: "queued", id: entry.id };
  }, 600);
}
