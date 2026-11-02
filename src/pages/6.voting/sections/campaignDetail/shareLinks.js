/* Share Links */

/** The query key a contestant's own link carries: /voting/:campaignId?contestant=:id. */
export const CONTESTANT_PARAM = "contestant";

/**
 * A link straight to one contestant: it opens the campaign with their vote
 * window up (or, once voting has closed, at their card). Their id, not their
 * number, so the link survives the Studio reordering the list.
 */
export const contestantLink = (campaignId, participantId) =>
  `${window.location.origin}/voting/${encodeURIComponent(campaignId)}?${CONTESTANT_PARAM}=${encodeURIComponent(participantId)}`;
