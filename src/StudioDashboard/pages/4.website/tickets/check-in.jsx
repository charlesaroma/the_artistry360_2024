/* Studio Ticket Check-in */
// At the door: pick the event, then scan a ticket's QR code or type its code.
// "Valid" marks it used; the same code again says "Already used"; a ticket
// for another event says "Wrong event" and is left untouched. Open to every
// Studio role, and built for a phone held in one hand.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Camera, Ticket } from "lucide-react";

import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { loadDoorList, checkOffline } from "@/StudioDashboard/lib/doorList";
import { ticketEventsResource, useCheckInTicket, useCollection } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { TICKET_CODE } from "@/utils/tickets";
import CheckInResult from "./sections/CheckInResult";
import { LOOK } from "./sections/checkInLook";
import OfflinePanel from "./sections/OfflinePanel";
import Scanner from "./sections/Scanner";

const canScan = typeof window !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
const AUTO_NEXT_MS = 2200;

/** A short buzz and a beep, so the person scanning does not have to look: one tone for in, a low double for stop. */
function signal(result) {
  try {
    navigator.vibrate?.(result === "valid" ? 80 : [120, 60, 120]);
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    signal.ctx ??= new Ctx();
    const ctx = signal.ctx;
    const beep = (freq, at, len) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.15, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + len);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at);
      o.stop(ctx.currentTime + at + len);
    };
    if (result === "valid") beep(880, 0, 0.15);
    else { beep(220, 0, 0.15); beep(220, 0.2, 0.15); }
  } catch {
    // No sound or vibration here: the screen still shows the answer.
  }
}

export default function StudioTicketCheckIn() {
  const check = useCheckInTicket();
  const tickets = useCollection(ticketEventsResource);
  // Drafts are not on sale: only events that can have tickets are offered.
  const events = tickets.items.filter((e) => e.status !== "Draft");
  const [chosen, setChosen] = useState("");
  const eventId = chosen || events[0]?.id || "";
  const event = events.find((e) => e.id === eventId);

  const [code, setCode] = useState("");
  const [answer, setAnswer] = useState(null); // { result, ticket?, eventTitle? }
  const [scanning, setScanning] = useState(false);
  const [viaCamera, setViaCamera] = useState(false);
  const [error, setError] = useState("");
  const [recent, setRecent] = useState([]); // this session's last scans
  const [inCount, setInCount] = useState(0); // valid check-ins this session, per event
  const [online, setOnline] = useState(() => navigator.onLine);
  const [, refresh] = useState(0); // bumped when the phone's offline list changes
  const door = eventId ? loadDoorList(eventId) : null;
  const busy = useRef(false);
  const input = useRef(null);
  const timer = useRef(null);

  const sold = event ? event.types.reduce((n, t) => n + (t.sold ?? 0), 0) : 0;

  const next = () => {
    clearTimeout(timer.current);
    setAnswer(null);
    setCode("");
    if (viaCamera) setScanning(true);
    else input.current?.focus();
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, []);

  const run = async (value, fromCamera = false) => {
    const found = value.toUpperCase().match(TICKET_CODE)?.[0] ?? value.trim().toUpperCase();
    if (busy.current || !found) return;
    busy.current = true;
    setError("");
    try {
      let r;
      if (!navigator.onLine) {
        if (!door) throw new Error("No connection, and no guest list on this phone. Download it while you have signal.");
        r = checkOffline(eventId, found);
        refresh((n) => n + 1);
      } else {
        try {
          r = await check.mutateAsync({ code: found, eventId: eventId || undefined });
        } catch (e) {
          // The connection dropped mid-scan: fall back to the phone's list if there is one.
          if (e?.status !== 0 || !door) throw e;
          r = checkOffline(eventId, found);
          refresh((n) => n + 1);
        }
      }
      signal(r.result);
      setViaCamera(fromCamera);
      setAnswer(r);
      setScanning(false);
      setRecent((list) => [{ code: found, result: r.result, name: r.ticket?.buyerName ?? "", at: Date.now() }, ...list].slice(0, 6));
      if (r.result === "valid") {
        setInCount((n) => n + 1);
        // A good scan at a busy door moves on by itself; anything else waits for a tap.
        if (fromCamera) timer.current = setTimeout(() => { setAnswer(null); setCode(""); setScanning(true); }, AUTO_NEXT_MS);
      }
    } catch (e) {
      setError(e?.message || "Could not check that ticket. Check the connection and try again.");
    } finally {
      busy.current = false;
    }
  };

  const onScan = (c) => run(c, true);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <Link to="/studio/tickets" className="inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tickets
      </Link>
      <PageHeader title="Check-in" description="Pick the event you are at, then scan the QR code on a ticket or type the code under it." />

      {events.length === 0 ? (
        <p className="rounded-2xl border border-border-default p-10 text-center text-sm text-text-muted">No ticketed events yet. Post a ticket first, then come back to check people in.</p>
      ) : (
        <>
          <Field
            label="Checking in for"
            options={events.map((e) => ({ value: e.id, label: e.title }))}
            value={eventId}
            onChange={(e) => { setChosen(e.target.value); setInCount(0); setRecent([]); setAnswer(null); }}
            hint={event ? `${sold} ticket${sold === 1 ? "" : "s"} sold · ${inCount} checked in on this phone` : undefined}
          />

          {answer ? (
            <CheckInResult answer={answer} onNext={next} event={event} />
          ) : (
            <>
              {scanning ? (
                <Scanner onCode={onScan} onClose={() => setScanning(false)} />
              ) : (
                canScan && <Button onClick={() => { setViaCamera(true); setScanning(true); }} className="w-full min-h-14"><Camera className="h-5 w-5" aria-hidden="true" /> Scan a QR code</Button>
              )}
              <form onSubmit={(e) => { e.preventDefault(); run(code); }} className="flex flex-col gap-3">
                <label htmlFor="ticket-code" className="text-xs font-bold uppercase tracking-widest text-text-secondary">Or type the ticket code</label>
                <input
                  id="ticket-code"
                  ref={input}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="TKT-XXXXXXXX"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  className="input min-h-14 text-center font-mono text-xl tracking-widest"
                />
                {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
                <Button type="submit" loading={check.isPending} disabled={!code.trim()} className="w-full">Check in</Button>
              </form>
              {!canScan && <p className="text-center text-xs text-text-muted">This browser cannot use the camera. Type the code instead.</p>}
            </>
          )}

          {recent.length > 0 && (
            <section aria-labelledby="recent-scans" className="flex flex-col gap-2">
              <h2 id="recent-scans" className="text-xs font-bold uppercase tracking-widest text-text-secondary">Last scans</h2>
              <ul className="flex flex-col gap-1.5">
                {recent.map((r) => {
                  const look = LOOK[r.result];
                  return (
                    <li key={`${r.code}-${r.at}`} className={cn("flex items-center gap-3 rounded-xl border px-3 py-2", look.box)}>
                      <look.Icon className={cn("h-5 w-5 shrink-0", look.text)} aria-hidden="true" />
                      <span className="font-mono text-sm font-bold tracking-wider text-text-primary">{r.code}</span>
                      <span className="min-w-0 flex-1 truncate text-xs text-text-secondary">{r.name}</span>
                      <span className={cn("shrink-0 text-xs font-bold uppercase tracking-widest", look.text)}>{look.title.split(":")[0]}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          <OfflinePanel eventId={eventId} door={door} online={online} onChange={() => refresh((n) => n + 1)} />
          <p className="flex items-center justify-center gap-2 text-center text-xs text-text-muted"><Ticket className="h-4 w-4" aria-hidden="true" /> A ticket is only marked used when the answer is green.</p>
        </>
      )}
    </div>
  );
}
