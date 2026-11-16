/* Organiser Pages Barrel */
import { lazyPage } from "@/utils/lazyPage";

// Each page is its own chunk; site visitors never download the dashboard.
// Folder 1 is the organiser door; the rest follow the nav (components/nav.js).
export const OrganizerLayout = lazyPage(() => import("./OrganizerLayout"));
export const OrganizerLogin = lazyPage(() => import("./pages/1.auth/organizer-login"));
export const OrganizerAcceptInvite = lazyPage(() => import("./pages/1.auth/accept-invite"));
export const OrganizerOverview = lazyPage(() => import("./pages/2.overview/overview"));
export const OrganizerCampaign = lazyPage(() => import("./pages/3.campaigns/campaign"));
export const OrganizerPayments = lazyPage(() => import("./pages/4.payments/payments"));
export const OrganizerAccount = lazyPage(() => import("./pages/5.account/account"));
export const OrganizerHelp = lazyPage(() => import("./pages/6.help/help"));
