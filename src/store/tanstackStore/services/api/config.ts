/* Api Base Url And Version */

/**
 * Where the API is comes from the build mode (.env.development, .env.production):
 * empty in development, so calls stay relative and Vite's dev proxy sends them
 * to the local server; https://api.theartistry360.com in a build.
 */
const DEFAULTS: Record<string, string> = {
  VITE_API_BASE_URL: "",
  VITE_API_VERSION: "v1",
  VITE_API_TIMEOUT: "15000",
};

function read(key: string) {
  const value: unknown = import.meta.env?.[key];
  return typeof value === "string" && value.trim() ? value.trim() : DEFAULTS[key];
}

export const apiBaseUrl = read("VITE_API_BASE_URL").replace(/\/+$/, "");
export const apiVersion = read("VITE_API_VERSION");
export const apiTimeout = Number(read("VITE_API_TIMEOUT"));

/** Everything the site and the Studio call sits under this. */
export const apiRoot = `${apiBaseUrl}/api/${apiVersion}`;

/**
 * Mocks stay on until a module is wired to the API. Services opt in one at a
 * time rather than this flag switching all of them at once.
 */
export const useMockApi = (import.meta.env?.VITE_API_MOCKS ?? "true") !== "false";

/**
 * Premiere pricing for pay-per-view, editable billing periods and the
 * pay-per-view defaults. On in demo mode; against the live API only once the
 * server has them (set VITE_PRICING_V2=true). Until then nothing new is sent.
 */
export const pricingV2 = useMockApi || import.meta.env?.VITE_PRICING_V2 === "true";

/**
 * Linking a ticket to a News & Events article (`Article.ticketEventId`). On in demo mode; against the live
 * API only once the server has the field (set VITE_EVENT_TICKET_LINK=true). Until then nothing new is sent.
 */
export const eventTicketLink = useMockApi || import.meta.env?.VITE_EVENT_TICKET_LINK === "true";

/**
 * A payment link on an Event article (`Article.paymentUrl`), for events paid outside the ticket system; it shows
 * as "Pay for event". On in demo mode; against the live API only once the server has the field (set
 * VITE_EVENT_PAYMENT_LINK=true). Until then nothing new is sent.
 */
export const eventPaymentLink = useMockApi || import.meta.env?.VITE_EVENT_PAYMENT_LINK === "true";

/**
 * Restricted ticket types with access codes (docs/20 §13). On in demo mode; against the live API only once
 * the server enforces them (set VITE_TICKET_ACCESS_CODES=true). Until then nothing new is shown or sent.
 */
export const eventTicketCodes = useMockApi || import.meta.env?.VITE_TICKET_ACCESS_CODES === "true";

/**
 * An optional end date and time on a ticket, for events over several days (docs/20 §14). On in demo mode;
 * against the live API only once the server has `endsAt` (set VITE_TICKET_ENDS_AT=true).
 */
export const ticketEndsAt = useMockApi || import.meta.env?.VITE_TICKET_ENDS_AT === "true";

/**
 * A checkout question that is a tick to agree (`TicketQuestion.kind: "agree"`), for example "I have my parent or
 * guardian's consent". On in demo mode; against the live API only once the server accepts the kind (set
 * VITE_TICKET_AGREE_QUESTIONS=true). Until then the Studio does not offer it and nothing new is sent.
 */
export const ticketAgreeQuestions = useMockApi || import.meta.env?.VITE_TICKET_AGREE_QUESTIONS === "true";

/**
 * The registration fee that unlocks each contestant's audition video (docs/21-registration-fee-backend-handoff.md).
 * On in demo mode; against the live API only once the server has it (set VITE_VOTING_REGISTRATION=true). Until then
 * the Studio does not offer the fee or the video link, /voting shows no videos, and nothing new is sent.
 */
export const votingRegistration = useMockApi || import.meta.env?.VITE_VOTING_REGISTRATION === "true";

/**
 * Extra photos (poses) on a talent profile: `Talent.photos` (docs/12, talent). On in demo mode; against the live
 * API only once the server stores the field (set VITE_TALENT_PHOTOS=true). Until then the Studio neither shows
 * the field nor sends it, and profiles keep their two-photo strip.
 */
export const talentPhotos = useMockApi || import.meta.env?.VITE_TALENT_PHOTOS === "true";

/**
 * The saved cast & crew list (Studio › Streaming › People, `streaming/people`). On in demo mode; against the live
 * API only once the server has it (set VITE_STREAMING_PEOPLE=true). Until then the People page is hidden and the
 * title form suggests names already used on other titles (and can copy a title's crew), which needs no server.
 */
export const streamingPeople = useMockApi || import.meta.env?.VITE_STREAMING_PEOPLE === "true";

/** Most extra photos one talent can have. */
export const MAX_TALENT_PHOTOS = 8;

export function apiUrl(path: string, params?: Record<string, unknown>) {
  const url = `${apiRoot}/${String(path).replace(/^\/+/, "")}`;
  const query = toQuery(params);
  return query ? `${url}?${query}` : url;
}

function toQuery(params?: Record<string, unknown>) {
  if (!params) return "";
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) value.forEach((v) => search.append(key, v));
    else search.append(key, String(value));
  }

  return search.toString();
}
