/* Studio Queries */
// The Studio's only door to data. Pages import from here, never from services.
export { useCollection, useDocument } from "./collection";
export * from "./overview";
export * from "./streaming";
export * from "./website";
export * from "./voting";
export * from "./organizers";
export * from "./uploads";
export * from "./options";
export * from "./settings";
export * from "./inbox";
export * from "./maintenance";
export * from "./tickets";
export { prefetchStudioPath } from "./prefetch";
export { useNavBadges, type BadgeKey } from "./badges";
