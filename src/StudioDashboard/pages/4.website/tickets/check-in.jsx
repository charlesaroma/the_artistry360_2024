/* Studio Ticket Check-in */
// At the door: scan a ticket's QR code (where the browser can) or type its
// code. "Valid" marks it used; the same code again says "Already used".
// Open to every Studio role, and built for a phone held in one hand.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Camera, CameraOff, CircleAlert, CircleCheck, CircleX } from "lucide-react";

import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import { useCheckInTicket } from "@/store/tanstackStore/queries/admin";
import { formatDateTime } from "@/utils/format";

const CODE = /TKT-[A-Z0-9]{8}/;
// BarcodeDetector is in Chrome and Android browsers; iPhones type the code instead.
const canScan = typeof window !== "undefined" && "BarcodeDetector" in window && Boolean(navigator.mediaDevices?.getUserMedia);

const LOOK = {
  valid: { Icon: CircleCheck, box: "border-success/40 bg-success/10", text: "text-success", title: "Valid: let them in" },
  used: { Icon: CircleAlert, box: "border-warning/40 bg-warning/10", text: "text-warning", title: "Already used" },
  invalid: { Icon: CircleX, box: "border-danger/40 bg-danger/10", text: "text-danger", title: "Not a valid ticket" },
};

/** The camera, looking for a ticket's QR code; calls `onCode` once per code seen. */
function Scanner({ onCode, onClose }) {
  const video = useRef(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let stream;
    let timer;
    let alive = true;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (!alive) return stream.getTracks().forEach((t) => t.stop());
        video.current.srcObject = stream;
        await video.current.play();
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        timer = setInterval(async () => {
          try {
            const found = await detector.detect(video.current);
            const code = found.map((f) => f.rawValue?.toUpperCase().match(CODE)?.[0]).find(Boolean);
            if (code) onCode(code);
          } catch {
            // A frame that cannot be read: try the next one.
          }
        }, 350);
      } catch {
        setProblem("The camera is not available. Allow camera access, or type the code instead.");
      }
    })();
    return () => {
      alive = false;
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onCode]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black">
        <video ref={video} playsInline muted className="aspect-square w-full object-cover" />
        <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-brand/70" aria-hidden="true" />
      </div>
      {problem && <p role="alert" className="text-sm font-semibold text-danger">{problem}</p>}
      <Button variant="ghost" onClick={onClose}><CameraOff className="h-4 w-4" aria-hidden="true" /> Close camera</Button>
    </div>
  );
}

export default function StudioTicketCheckIn() {
  const check = useCheckInTicket();
  const [code, setCode] = useState("");
  const [answer, setAnswer] = useState(null); // { result, ticket? }
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const input = useRef(null);

  const run = useCallback(async (value) => {
    if (busy.current || !value.trim()) return;
    busy.current = true;
    setError("");
    try {
      const r = await check.mutateAsync(value);
      setAnswer(r);
      setScanning(false);
    } catch (e) {
      setError(e?.message || "Could not check that ticket. Check the connection and try again.");
    } finally {
      busy.current = false;
    }
  }, [check]);

  const next = () => {
    setAnswer(null);
    setCode("");
    input.current?.focus();
  };

  const look = answer ? LOOK[answer.result] : null;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <Link to="/studio/tickets" className="inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tickets
      </Link>
      <PageHeader title="Check-in" description="Scan the QR code on a ticket, or type the code printed under it." />

      {answer ? (
        <div role="status" aria-live="polite" className={`flex flex-col items-center gap-4 rounded-3xl border p-8 text-center ${look.box}`}>
          <look.Icon className={`h-16 w-16 ${look.text}`} aria-hidden="true" />
          <h2 className={`text-heading ${look.text}`}>{look.title}</h2>
          {answer.ticket && (
            <dl className="flex flex-col gap-1 text-base text-text-primary">
              <dt className="sr-only">Ticket</dt>
              <dd className="font-mono text-lg font-bold tracking-wider">{answer.ticket.code}</dd>
              <dt className="sr-only">Type</dt>
              <dd className="font-semibold">{answer.ticket.typeName}</dd>
              <dt className="sr-only">Buyer</dt>
              <dd className="text-text-secondary">{answer.ticket.buyerName}</dd>
              {answer.result === "used" && answer.ticket.usedAt && <dd className="mt-1 text-sm text-warning">Checked in {formatDateTime(answer.ticket.usedAt)}</dd>}
            </dl>
          )}
          {answer.result === "invalid" && <p className="text-sm text-text-secondary">No ticket with that code. Check it and try again.</p>}
          <Button onClick={next} className="mt-2 w-full">Next ticket</Button>
        </div>
      ) : (
        <>
          {scanning ? (
            <Scanner onCode={run} onClose={() => setScanning(false)} />
          ) : (
            canScan && <Button onClick={() => setScanning(true)} className="w-full"><Camera className="h-5 w-5" aria-hidden="true" /> Scan a QR code</Button>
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
          {!canScan && <p className="text-center text-xs text-text-muted">This browser cannot scan QR codes. Type the code, or open this page in Chrome on an Android phone to scan.</p>}
        </>
      )}
    </div>
  );
}
