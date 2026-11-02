/* Site Queries */
// The public site's only door to data. One hook per resource; sections that
// share a hook share the cache entry.
import { useQuery } from "@tanstack/react-query";

import { academyQueries } from "./academy";
import { contentQueries } from "./content";
import { profileQueries } from "./talent";
import { campaignQueries, trustsPaymentReturnParams, useCheckoutWindow, useMyVote, usePaymentReturn, useVoting } from "./voting";

export const useClasses = () => useQuery(contentQueries.classes());
export const useEvents = () => useQuery(contentQueries.events());
export const useEvent = (id?: string) => useQuery(contentQueries.event(id));
export const useGallery = () => useQuery(contentQueries.gallery());
export const useProfiles = (page = 1) => useQuery(profileQueries.list(page));
export const useProfile = (id?: string) => useQuery(profileQueries.detail(id));
export const useMonologues = (talentId?: string) => useQuery(profileQueries.monologues(talentId));
export const useCampaigns = () => useQuery(campaignQueries.list());
export const useCampaign = (id?: string) => useQuery(campaignQueries.detail(id));
export const useClassTimetable = () => useQuery(academyQueries.timetable());
export const useClassPlayback = (id?: string) => useQuery(academyQueries.playback(id));

export { academyQueries, campaignQueries, contentQueries, profileQueries, trustsPaymentReturnParams, useCheckoutWindow, useMyVote, usePaymentReturn, useVoting };
export { useRequestCampaign, useRequestBooking, useSendMessage } from "./forms";
export { prefetchSitePath } from "./prefetch";
