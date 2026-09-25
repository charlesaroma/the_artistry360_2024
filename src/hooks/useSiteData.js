/* Site Data Hooks */
// One query per public resource; sections that share a key share the cache.
import { useQuery } from "@tanstack/react-query";

import { listUpcomingClasses } from "@/services/academy/liveClassesApi";
import { getClasses } from "@/services/content/classesApi";
import { listEvents } from "@/services/content/eventsApi";
import { getGallery } from "@/services/content/galleryApi";
import { getProfile, listProfiles } from "@/services/talent/profilesApi";
import { getCampaign, listCampaigns, listPastCampaigns } from "@/services/voting/campaignsApi";

export const useClasses = () => useQuery({ queryKey: ["classes"], queryFn: getClasses });
export const useEvents = () => useQuery({ queryKey: ["events"], queryFn: listEvents });
export const useGallery = () => useQuery({ queryKey: ["gallery"], queryFn: getGallery });
export const useProfiles = () => useQuery({ queryKey: ["profiles"], queryFn: listProfiles });
export const useProfile = (id) =>
  useQuery({ queryKey: ["profiles", id], queryFn: () => getProfile(id), enabled: Boolean(id), retry: false });
export const useCampaigns = () => useQuery({ queryKey: ["campaigns"], queryFn: listCampaigns });
export const usePastCampaigns = () => useQuery({ queryKey: ["campaigns", "past"], queryFn: listPastCampaigns });
export const useCampaign = (id) =>
  useQuery({ queryKey: ["campaigns", id], queryFn: () => getCampaign(id), enabled: Boolean(id), retry: false });
export const useUpcomingClasses = () => useQuery({ queryKey: ["live-classes", "upcoming"], queryFn: listUpcomingClasses });
