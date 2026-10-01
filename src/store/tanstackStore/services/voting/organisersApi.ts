/* Organiser Requests Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection } from "../store/collectionStore";
import type { OrganiserRequest } from "../types";
import { organiserRequests } from "@/data/organiserRequests";

/**
 * Organisers don't get accounts or passwords. They send a request from the
 * public "Run a campaign" page; the Studio team reviews it, calls them, and
 * builds the campaign for them (MOU 3B: manual approval). One list, written
 * by the public form and read by the Studio.
 */
const requests = createCollection<OrganiserRequest>("organiser-requests", organiserRequests as OrganiserRequest[], { idPrefix: "orq" });

type RequestForm = Omit<OrganiserRequest, "id" | "status" | "submittedAt" | "campaignId">;
const FIELDS: (keyof RequestForm)[] = ["orgName", "contactName", "email", "phone", "campaignType", "campaignName", "contestants", "start", "description"];

/** Public. Live: `POST organisers/requests` (rate limited per IP, every field re-validated). */
export function requestCampaign(payload: Partial<RequestForm> & { agreed?: boolean }) {
  return mockApi(() => {
    if (!payload?.email?.trim()) throw new ApiError("An email address is required.", 422);
    // Keep only known fields: nothing else from the page is stored.
    const row = Object.fromEntries(FIELDS.map((k) => [k, String(payload[k] ?? "").trim()])) as RequestForm;
    const created = requests.create({ ...row, status: "pending", submittedAt: new Date().toISOString() });
    return { id: created.id, status: created.status };
  }, 600);
}

/* ── Studio (realm: admin) ── */

/** Live: `GET organisers/requests`, newest first. */
export const listOrganiserRequests = ({ signal }: RequestOptions = {}) => mockApi(requests.list, 250, signal);

/** Approve (with the campaign made for it) or decline. Live: `PATCH organisers/requests/:id`; the server emails the organiser. */
export const updateOrganiserRequest = (id: Id, patch: Partial<OrganiserRequest>) => mockApi(() => requests.update(id, patch));
