/* Organiser Pages Barrel */
import { lazy } from "react";

// Each page is its own chunk; site visitors never download the dashboard.
// Folder 1 is the organiser door; the rest follow the nav (components/nav.js).
export const OrganizerLayout = lazy(() => import("./OrganizerLayout"));
export const OrganizerLogin = lazy(() => import("./pages/1.auth/organizer-login"));
export const OrganizerAcceptInvite = lazy(() => import("./pages/1.auth/accept-invite"));
export const OrganizerOverview = lazy(() => import("./pages/2.overview/overview"));
export const OrganizerCampaign = lazy(() => import("./pages/3.campaigns/campaign"));
export const OrganizerPayments = lazy(() => import("./pages/4.payments/payments"));
export const OrganizerAccount = lazy(() => import("./pages/5.account/account"));
export const OrganizerHelp = lazy(() => import("./pages/6.help/help"));
