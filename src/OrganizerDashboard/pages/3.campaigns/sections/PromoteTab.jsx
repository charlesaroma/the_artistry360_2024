/* Promote Tab */
import { useEffect, useState } from "react";
import { Copy, Download, MessageCircle, Check } from "lucide-react";

import Button from "@/components/ui/Button";
import { useMyContestants } from "@/store/tanstackStore/queries/organizer";
import { day } from "@/OrganizerDashboard/lib/campaignState";
import { FORMATS, download, drawPoster, slug } from "@/OrganizerDashboard/lib/poster";
import { qrDataUrl } from "@/OrganizerDashboard/lib/qr";

const linkFor = (path) => `${window.location.origin}${path}`;

function CopyButton({ text, label = "Copy link" }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    await navigator.clipboard?.writeText(text).catch(() => {});
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };
  return <Button variant="ghost" onClick={copy} className="btn-sm">{done ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} {done ? "Copied" : label}</Button>;
}

/**
 * Getting votes: the campaign link and its QR code, a WhatsApp message ready
 * to send, and a "Vote for me" poster for every contestant (made on this
 * device) to post on Status, Instagram or Facebook.
 */
export default function PromoteTab({ campaign: c }) {
  const link = linkFor(`/voting/${c.id}`);
  const { items } = useMyContestants(c.id);
  const [qr, setQr] = useState("");
  const [format, setFormat] = useState("story");
  const [making, setMaking] = useState("");
  const [error, setError] = useState("");
  const message = `Vote in ${c.title} on The Artistry360! One free vote every day: ${link}`;

  useEffect(() => {
    let alive = true;
    qrDataUrl(link, 600).then((url) => alive && setQr(url));
    return () => { alive = false; };
  }, [link]);

  const poster = async (key, opts, filename) => {
    setError("");
    setMaking(key);
    try {
      download(await drawPoster({ format, link, campaign: c.title, ...opts }), `${filename}-${format}.png`);
    } catch {
      setError("That poster couldn't be made. If the photo is a link from another site, upload it instead.");
    } finally {
      setMaking("");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {c.publishStatus !== "published" && <p className="rounded-2xl border border-info/30 bg-info/10 px-4 py-3 text-sm text-info">Your campaign isn't published yet: the link works for voters once it is.</p>}

      <section className="grid gap-6 rounded-3xl border border-white/8 bg-surface-card/60 p-5 md:grid-cols-[1fr_auto] md:p-6">
        <div className="flex min-w-0 flex-col gap-4">
          <h2 className="text-subheading font-bold">Campaign link</h2>
          <p className="truncate rounded-xl border border-white/10 bg-surface-primary px-4 py-3 font-mono text-sm text-text-primary">{link}</p>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={link} />
            <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Share on WhatsApp</a>
            <CopyButton text={message} label="Copy message" />
          </div>
          <p className="text-xs text-text-muted">Each participant's own posters below carry the same link, so every share brings voters to the campaign.</p>
        </div>
        {qr && (
          <div className="flex flex-col items-center gap-2">
            <img src={qr} alt={`QR code for ${link}`} className="h-40 w-40 rounded-xl bg-white p-2" />
            <button type="button" onClick={() => fetch(qr).then((r) => r.blob()).then((b) => download(b, `${slug(c.title)}-qr.png`))} className="flex min-h-10 items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand"><Download className="h-3.5 w-3.5" aria-hidden="true" /> Download QR</button>
          </div>
        )}
      </section>

      <section aria-labelledby="posters-title" className="flex flex-col gap-4 rounded-3xl border border-white/8 bg-surface-card/60 p-5 md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="posters-title" className="text-subheading font-bold">Posters</h2>
            <p className="mt-1 text-sm text-text-muted">Send each participant their poster so they can ask their friends to vote.</p>
          </div>
          <div role="radiogroup" aria-label="Poster size" className="flex gap-1 rounded-full border border-white/10 p-1">
            {Object.entries(FORMATS).map(([id, f]) => (
              <button key={id} type="button" role="radio" aria-checked={format === id} onClick={() => setFormat(id)} className={`min-h-9 rounded-full px-3 text-xs font-bold ${format === id ? "bg-brand text-black" : "text-text-secondary hover:text-text-primary"}`}>{f.label}</button>
            ))}
          </div>
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
        <ul className="divide-y divide-white/5">
          <li className="flex items-center gap-3 py-3">
            {c.image ? <img src={c.image} alt="" className="h-12 w-20 shrink-0 rounded-lg object-cover" /> : <span className="h-12 w-20 shrink-0 rounded-lg bg-white/10" />}
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">Campaign poster</span>
            <Button variant="ghost" className="btn-sm" loading={making === "campaign"} onClick={() => poster("campaign", { kind: "campaign", photo: c.image, dates: `${day(c.startDate)} – ${day(c.endDate)}` }, slug(c.title))}><Download className="h-4 w-4" aria-hidden="true" /> Poster</Button>
          </li>
          {items.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              {p.photo ? <img src={p.photo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" /> : <span className="h-12 w-12 shrink-0 rounded-full bg-white/10" />}
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.fullName} <span className="font-normal text-text-muted">· No. {p.number}</span></span>
              <Button variant="ghost" className="btn-sm" loading={making === p.id} onClick={() => poster(p.id, { kind: "contestant", photo: p.photo, name: p.fullName, number: p.number }, slug(p.fullName))}><Download className="h-4 w-4" aria-hidden="true" /> Poster</Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
