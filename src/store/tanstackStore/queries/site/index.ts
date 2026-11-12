/* Site Queries */
// The public site's only door to data. One hook per resource; sections that
// share a hook share the cache entry.
import { useQuery } from "@tanstack/react-query";

import { getChargeRates } from "../../services/payments/chargesApi";
import { chargesFor } from "@/utils/charges";

import { academyQueries } from "./academy";
import { contentQueries } from "./content";
import { profileQueries } from "./talent";
import { ticketQueries, useBuyTickets, useUnlockTicketType } from "./tickets";
import { campaignQueries, myVoteQuery, trustsPaymentReturnParams, useCheckoutWindow, useMyVote, usePaymentReturn, useVoting } from "./voting";

export const useClasses = () => useQuery(contentQueries.classes());
export const useEvents = () => useQuery(contentQueries.events());
export const useEvent = (id?: string) => useQuery(contentQueries.event(id));
export const useGallery = () => useQuery(contentQueries.gallery());
/** The Studio's community links, for the footer and event pages; empty data while off. */
export const useCommunity = () => useQuery(contentQueries.community());
export const useProfiles = (page = 1) => useQuery(profileQueries.list(page));
export const useProfile = (id?: string) => useQuery(profileQueries.detail(id));
export const useMonologues = (talentId?: string) => useQuery(profileQueries.monologues(talentId));
export const useTicketEvents = () => useQuery(ticketQueries.list());
export const useTicketEvent = (id?: string) => useQuery(ticketQueries.detail(id));
export const useCampaigns = () => useQuery(campaignQueries.list());
export const useCampaign = (id?: string) => useQuery(campaignQueries.detail(id));
export const useClassTimetable = () => useQuery(academyQueries.timetable());
export const useClassPlayback = (id?: string) => useQuery(academyQueries.playback(id));

/**
 * A price with the charges on top, as the payer will be asked for it. Until
 * the rates arrive, the usual ones; the server works out what's charged.
 */
export function useCharges(priceUGX: number) {
  const { data: rates } = useQuery({ queryKey: ["site", "charges"], queryFn: ({ signal }) => getChargeRates({ signal }), staleTime: 10 * 60_000 });
  return chargesFor(priceUGX, rates);
}

export { useBuyTickets, useUnlockTicketType };
export { academyQueries, campaignQueries, contentQueries, myVoteQuery, profileQueries, trustsPaymentReturnParams, useCheckoutWindow, useMyVote, usePaymentReturn, useVoting };
export { useRequestCampaign, useRequestBooking, useSendMessage } from "./forms";
export { prefetchSitePath } from "./prefetch";
