/* Ingest Details */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Eye, EyeOff } from "lucide-react";

import Modal from "@/components/ui/Modal";
import { liveClassQueries } from "@/store/tanstackStore/queries/admin";

/** The OBS settings for a class: server URL and a stream key kept hidden by default. */
export default function IngestDetails({ liveClass, onClose }) {
  // Not cached: a key is fetched fresh each time the dialog opens.
  const { data: ingest, error, isLoading } = useQuery(liveClassQueries.ingest(liveClass.id));
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState("");

  const copy = async (key, value) => {
    await navigator.clipboard?.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <Modal isOpen onClose={onClose} title="Streaming Setup" size="sm">
      <p className="mb-6 text-sm text-text-secondary">
        In OBS, open <strong>Settings → Stream</strong>, choose <strong>Custom</strong> and paste these. Never share the key; anyone with it can broadcast as this class.
      </p>
      <p className="mb-6 text-sm text-text-secondary">
        The class shows as <strong>Live</strong> on /classes as soon as OBS starts streaming, and <strong>Ended</strong> a minute after it stops. With Record replay on, the recording follows a few minutes later. Changing who can watch or Record replay makes a new key.
      </p>
      {isLoading && <p className="text-sm text-text-muted">Getting the stream details…</p>}
      {/* Until a video provider is connected, the API says so (503 video_provider_not_configured). */}
      {error && <p className="rounded-xl border border-border-subtle bg-surface-card p-4 text-sm text-text-secondary">{error.message}</p>}
      {ingest && (
        <dl className="flex flex-col gap-4">
          {/* Server is always shown; the key stays dotted until revealed. Both can be copied. */}
          {[
            ["server", "Server", ingest.server, true],
            ["key", "Stream Key", ingest.streamKey, reveal],
          ].map(([key, label, value, visible]) => (
            <div key={key}>
              <dt className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">{label}</dt>
              <dd className="flex items-center gap-2">
                <code className="input truncate font-mono text-xs">{visible ? value : "•".repeat(24)}</code>
                {key === "key" && (
                  <button type="button" onClick={() => setReveal((r) => !r)} aria-label={reveal ? "Hide key" : "Show key"} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-lg text-text-muted hover:text-text-primary">
                    {reveal ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                )}
                <button type="button" onClick={() => copy(key, value)} aria-label={`Copy ${label}`} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-lg text-text-muted hover:text-brand">
                  {copied === key ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                </button>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Modal>
  );
}
