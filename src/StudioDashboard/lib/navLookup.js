/* Studio Nav Lookup */
import { STUDIO_NAV } from "./constants";

/**
 * The sidebar entry the current path belongs to, with its group: what the
 * header's breadcrumb shows. The longest matching path wins, so
 * /studio/voting/campaigns is Voting › Campaigns, not Voting › Overview.
 */
export function currentNav(pathname) {
  let best = null;
  for (const group of STUDIO_NAV) {
    for (const item of group.items) {
      const hit = item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);
      if (hit && (!best || item.to.length > best.item.to.length)) best = { group: group.label, item };
    }
  }
  return best;
}
