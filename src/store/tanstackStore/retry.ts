/* Retry Rules */
// A failed read is tried again before anyone sees an error: a server restart, a deploy or a weak phone signal
// usually passes within seconds. Only server failures and lost connections are retried (a 404 or a 422 will not
// fix itself), and only reads: queries retry, writes (votes, payments, saves) never do, so nothing is sent twice.
import { isServerError } from "./services/api/error";

/** Up to this many more tries after the first. */
export const MAX_RETRIES = 3;

export const shouldRetry = (failureCount: number, error: unknown) => isServerError(error) && failureCount < MAX_RETRIES;

/** 1 s, 2 s, 4 s, then 5 s at most. `attempt` is 0 for the first retry. */
export const retryDelay = (attempt: number) => Math.min(1000 * 2 ** attempt, 5000);
