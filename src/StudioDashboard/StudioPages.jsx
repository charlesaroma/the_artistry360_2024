/* Studio Pages Barrel */
import { lazy } from "react";

// Each module is its own chunk, so opening the Studio downloads only the
// shell and the module in view. Order follows the sidebar (lib/constants.jsx);
// folder numbers follow it too.

// The shell is a chunk of its own; site visitors never download it.
export const StudioLayout = lazy(() => import("./StudioLayout"));

export const StudioOverview = lazy(() => import("./pages/1.overview/overview"));

// Streaming
export const StreamingLibrary = lazy(() => import("./pages/2.streaming/1.library/library"));
export const StreamingLiveClasses = lazy(() => import("./pages/2.streaming/2.live-classes/live-classes"));
export const StreamingCatalog = lazy(() => import("./pages/2.streaming/3.catalog/catalog"));
export const StreamingSubscriptions = lazy(() => import("./pages/2.streaming/4.subscriptions/subscriptions"));
export const StreamingAds = lazy(() => import("./pages/2.streaming/5.ads/ads"));
export const StreamingSite = lazy(() => import("./pages/2.streaming/6.stream-site/stream-site"));

// Website
export const StudioTalent = lazy(() => import("./pages/3.website/1.talent/talent"));
export const StudioNews = lazy(() => import("./pages/3.website/2.news/news"));
export const StudioGallery = lazy(() => import("./pages/3.website/3.gallery/gallery"));

export const StudioVoting = lazy(() => import("./pages/4.voting/voting"));
export const StudioSettings = lazy(() => import("./pages/5.settings/settings"));
