/* Participant Share Card */

/**
 * The 1200 × 630 image a shared participant link shows: their photo (whole, never cropped), "Vote for" and
 * their name, the campaign, and the logo. Link previews are wide and these photos are tall, so the photo alone
 * would be cropped to a strip (often cutting the face) by WhatsApp and Facebook.
 *
 * satori lays the card out as SVG, resvg (WebAssembly) draws it, and it goes out as a JPEG: WhatsApp drops preview
 * images over about 300 KB. Assets come in through `load(path)`, so the same code runs in the Netlify Function
 * (netlify/functions/share-card.mjs, fetching /share/…) and in a local check (reading public/…).
 * Same approach as the stream site's film cards (stream.theartistry360/netlify/shared/title-card.js).
 */
import satori from "satori";
import { initWasm, Resvg } from "@resvg/resvg-wasm";
import jpeg from "jpeg-js";

export const WIDTH = 1200;
export const HEIGHT = 630;
const BRAND = "#f67d12";

let ready = null; // { fonts, logo }

export function dataUrl(buffer, type) {
  const bytes = new Uint8Array(buffer);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:${type};base64,${btoa(s)}`;
}

async function setup(load) {
  if (ready) return ready;
  const [wasm, regular, bold, logo] = await Promise.all([
    load("/share/resvg.wasm"),
    load("/share/fonts/Quicksand-500.ttf"),
    load("/share/fonts/Quicksand-700.ttf"),
    load("/brand/logo/png/artistry360-logo-horizontal-on-dark-200px.png"),
  ]);
  await initWasm(wasm);
  ready = {
    fonts: [
      { name: "Quicksand", data: regular, weight: 500, style: "normal" },
      { name: "Quicksand", data: bold, weight: 700, style: "normal" },
    ],
    logo: dataUrl(logo, "image/png"),
  };
  return ready;
}

// Names and titles can carry invisible direction marks; they print as boxes, so they go.
const clean = (s) => String(s ?? "").replace(/[‎‏‪-‮⁦-⁩]/g, "").replace(/\s+/g, " ").trim();
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// satori takes plain { type, props } nodes; h() keeps them readable.
const h = (type, style, ...children) => ({ type, props: { style, children: children.length > 1 ? children : children[0] } });
const img = (src, style) => ({ type: "img", props: { src, style } });

/**
 * JPEG bytes for one participant: { name, campaign, closes ("26 Nov 2026" or ""), photo (a data URL: jpeg or png) }.
 */
export async function renderParticipantCard(p, load) {
  const { fonts, logo } = await setup(load);
  const name = clean(p.name);
  const nameSize = name.length > 26 ? 56 : name.length > 18 ? 68 : 82;

  const card = h(
    "div",
    { width: WIDTH, height: HEIGHT, display: "flex", position: "relative", fontFamily: "Quicksand", color: "#faf7f2", backgroundImage: "linear-gradient(135deg, #2a1507 0%, #0a0502 55%, #000 100%)" },
    h(
      "div",
      { position: "relative", display: "flex", alignItems: "center", width: WIDTH, height: HEIGHT, padding: "0 76px", gap: 64 },
      img(p.photo, { width: 416, height: 520, objectFit: "cover", borderRadius: 28, border: "3px solid rgba(246,125,18,0.55)", boxShadow: "0 30px 70px rgba(0,0,0,0.65)" }),
      h(
        "div",
        { display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, height: 520 },
        h("div", { display: "flex", fontSize: 28, fontWeight: 700, color: BRAND, letterSpacing: 7, textTransform: "uppercase", marginBottom: 18 }, "Vote for"),
        h("div", { display: "flex", fontSize: nameSize, fontWeight: 700, lineHeight: 1.04, letterSpacing: -1 }, name),
        h("div", { display: "flex", fontSize: 30, fontWeight: 500, color: "rgba(250,247,242,0.78)", marginTop: 26 }, clip(clean(p.campaign), 64)),
        h("div", { display: "flex", fontSize: 28, fontWeight: 700, color: BRAND, marginTop: 22 }, "Cast your free vote today"),
        p.closes ? h("div", { display: "flex", fontSize: 24, fontWeight: 500, color: "rgba(250,247,242,0.6)", marginTop: 8 }, `Voting closes ${p.closes}`) : h("div", { display: "flex" }),
        h("div", { display: "flex", flex: 1 }),
        img(logo, { width: 229, height: 50 }),
      ),
    ),
  );

  const svg = await satori(card, { width: WIDTH, height: HEIGHT, fonts });
  const image = new Resvg(svg, { fitTo: { mode: "width", value: WIDTH } }).render();
  return jpeg.encode({ data: image.pixels, width: image.width, height: image.height }, 82).data;
}
