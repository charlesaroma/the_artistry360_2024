/* Studio Pages Barrel */
import { lazy } from "react";

// Each module is its own chunk, so opening the Studio downloads only the
// shell and the module in view. The sidebar order lives in lib/constants.jsx;
// the folder numbers follow it.
// The shell is a chunk of its own; site visitors never download it.
export const StudioLayout = lazy(() => import("./StudioLayout"));

export const StudioOverview = lazy(() => import("./pages/1.overview/overview"));
export const StudioTalent = lazy(() => import("./pages/2.talent/talent"));
export const StudioVoting = lazy(() => import("./pages/3.voting/voting"));
export const StudioNews = lazy(() => import("./pages/4.news/news"));
export const StudioGallery = lazy(() => import("./pages/5.gallery/gallery"));
export const StudioStreaming = lazy(() => import("./pages/6.streaming/streaming"));
export const StudioSettings = lazy(() => import("./pages/7.settings/settings"));
