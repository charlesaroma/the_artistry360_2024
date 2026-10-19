/* Query Key Roots */
import type { Id, Realm } from "../services/api/types";

/**
 * Every key starts with its realm so a realm can be cleared, persisted or
 * refreshed on its own (docs/14-state-management.md, section 4).
 *
 *   ["site", …]            public reads anyone can see; persisted
 *   ["member", voterId, …] one voter's own data; never persisted
 *   ["admin", …]           Studio data; never persisted, cleared on sign-out
 *   ["organizer", …]       a partner's own campaigns and money; never persisted, cleared on sign-out
 */
export const siteRoot = ["site"] as const;
export const adminRoot = ["admin"] as const;
export const organizerRoot = ["organizer"] as const;
export const memberRoot = (memberId: Id) => ["member", memberId] as const;

/** The prefix to remove when a realm signs out or its token is rejected. */
export const realmRoot = (realm: Realm) => [realm] as const;
