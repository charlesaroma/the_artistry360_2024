/* Ticket Scanner */
// The camera, looking for a ticket's QR code. Uses the browser's own
// BarcodeDetector where it exists (Chrome, Android) and a small decoder
// everywhere else (iPhones, Safari, Firefox), so every door phone can scan.
import { useEffect, useRef, useState } from "react";
import { CameraOff } from "lucide-react";

import Button from "@/components/ui/Button";
import { TICKET_CODE } from "@/utils/tickets";

const nativeScan = typeof window !== "undefined" && "BarcodeDetector" in window;

/** Reads one frame: the ticket code in it, or null. */
async function makeReader() {
  if (nativeScan) {
    const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    return async (video) => {
      const found = await detector.detect(video);
      return found.map((f) => f.rawValue?.toUpperCase().match(TICKET_CODE)?.[0]).find(Boolean) ?? null;
    };
  }
  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return async (video) => {
    // A smaller picture decodes much faster and is plenty for a QR held up close.
    const w = 480;
    const h = Math.round((video.videoHeight / video.videoWidth) * w) || w;
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(video, 0, 0, w, h);
    const hit = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
    return hit?.data?.toUpperCase().match(TICKET_CODE)?.[0] ?? null;
  };
}

export default function Scanner({ onCode, onClose }) {
  const video = useRef(null);
  const latest = useRef(onCode);
  const [problem, setProblem] = useState("");
  useEffect(() => { latest.current = onCode; }, [onCode]);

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
        const read = await makeReader();
        let reading = false;
        timer = setInterval(async () => {
          if (reading || !video.current?.videoWidth) return;
          reading = true;
          try {
            const code = await read(video.current);
            if (code && alive) latest.current(code);
          } catch {
            // A frame that cannot be read: try the next one.
          } finally {
            reading = false;
          }
        }, 250);
      } catch {
        setProblem("The camera is not available. Allow camera access, or type the code instead.");
      }
    })();
    return () => {
      alive = false;
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black">
        <video ref={video} playsInline muted className="aspect-square w-full object-cover" />
        {/* The frame to aim at. */}
        <div className="pointer-events-none absolute inset-10 rounded-3xl border-2 border-brand/80 shadow-[0_0_0_9999px_rgb(0_0_0/0.35)]" aria-hidden="true" />
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs font-bold uppercase tracking-widest text-white/80">Hold the QR code inside the frame</p>
      </div>
      {problem && <p role="alert" className="text-sm font-semibold text-danger">{problem}</p>}
      <Button variant="ghost" onClick={onClose}><CameraOff className="h-4 w-4" aria-hidden="true" /> Close camera</Button>
    </div>
  );
}
