/* Document Head */
// Writes a page's SEO tags into <head>. Every one carries data-seo (the
// defaults in index.html and the edge function's too), so each page
// replaces the whole set and nothing stale is left behind.
import { headTags } from "./seo";

const origin = () => (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/+$/, "");

export function applyHead(meta) {
  document.title = meta.title;
  document.head.querySelectorAll("[data-seo]").forEach((el) => el.remove());
  const frag = document.createDocumentFragment();
  for (const t of headTags(meta, origin())) {
    const el = document.createElement(t.tag);
    if (t.json) {
      el.type = "application/ld+json";
      el.textContent = JSON.stringify(t.json);
    } else {
      for (const [k, v] of Object.entries(t.attrs)) el.setAttribute(k, v);
    }
    el.setAttribute("data-seo", "");
    frag.appendChild(el);
  }
  document.head.appendChild(frag);
}
