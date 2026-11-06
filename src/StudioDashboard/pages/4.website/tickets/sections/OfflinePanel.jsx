/* Offline Door Panel */
// Venue internet is unreliable: download the guest list before the doors open
// and the phone keeps checking people in without a connection. Check-ins made
// offline wait on the phone and are sent when the connection returns.
import { useEffect, useRef, useState } from "react";
import { CloudDownload, RefreshCw, Trash2, WifiOff } from "lucide-react";

import Button from "@/components/ui/Button";
import { clearDoorList, loadDoorList, saveDoorList } from "@/StudioDashboard/lib/doorList";
import { useDownloadGuestList, useSyncCheckIns } from "@/store/tanstackStore/queries/admin";
import { formatDateTime } from "@/utils/format";

export default function OfflinePanel({ eventId, door, online, onChange }) {
  const download = useDownloadGuestList();
  const sync = useSyncCheckIns();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const pending = door?.queue.length ?? 0;
  const syncing = useRef(false);

  const runSync = async () => {
    const list = loadDoorList(eventId);
    if (!list?.queue.length || syncing.current) return;
    syncing.current = true;
    setError("");
    try {
      const sent = list.queue;
      const answers = await sync.mutateAsync({ eventId, checkIns: sent });
      // Anything that arrived while this ran stays queued.
      const fresh = loadDoorList(eventId) ?? list;
      fresh.queue = fresh.queue.filter((q) => !sent.some((s) => s.code === q.code));
      saveDoorList(eventId, fresh);
      const clashes = answers.filter((a) => a.result !== "valid").length;
      setNote(clashes ? `${sent.length} sent. ${clashes} of them had already been used elsewhere: check the sales list.` : `${sent.length} check-in${sent.length === 1 ? "" : "s"} sent.`);
      onChange();
    } catch (e) {
      setError(e?.message || "Could not send the check-ins yet. They are safe on this phone.");
    } finally {
      syncing.current = false;
    }
  };

  // The connection came back with check-ins waiting: send them.
  useEffect(() => {
    window.addEventListener("online", runSync);
    return () => window.removeEventListener("online", runSync);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runSync reads the latest list from storage each time
  }, [eventId]);

  const getList = async () => {
    setError("");
    setNote("");
    try {
      const guests = await download.mutateAsync(eventId);
      const queue = loadDoorList(eventId)?.queue ?? [];
      // Check-ins still waiting to sync stay marked used.
      for (const g of guests) if (queue.some((q) => q.code === g.code)) g.status = "used";
      saveDoorList(eventId, { guests, queue, savedAt: new Date().toISOString() });
      onChange();
    } catch (e) {
      setError(e?.message || "Could not download the guest list. Try again with a connection.");
    }
  };

  const remove = () => {
    if (pending && !window.confirm(`${pending} check-in${pending === 1 ? " has" : "s have"} not been sent yet. Remove the list anyway?`)) return;
    clearDoorList(eventId);
    onChange();
  };

  return (
    <section aria-labelledby="offline-door" className="flex flex-col gap-3 rounded-2xl border border-white/10 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="offline-door" className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary">
          <WifiOff className="h-4 w-4" aria-hidden="true" /> Offline mode
        </h2>
        <span className={`rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-widest ${online ? "border-success/20 bg-success-muted text-success" : "border-warning/30 bg-warning-muted text-warning"}`}>{online ? "Online" : "Offline"}</span>
      </div>
      {door ? (
        <p className="text-sm text-text-secondary">
          Guest list on this phone: <strong className="text-text-primary">{door.guests.length}</strong> ticket{door.guests.length === 1 ? "" : "s"}, saved {formatDateTime(door.savedAt)}.
          {pending > 0 && <> <strong className="text-warning">{pending}</strong> check-in{pending === 1 ? "" : "s"} waiting to be sent.</>}
        </p>
      ) : (
        <p className="text-sm text-text-muted">Download the guest list while you have signal. If the internet drops at the door, this phone keeps checking people in.</p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={getList} loading={download.isPending} disabled={!online}><CloudDownload className="h-4 w-4" aria-hidden="true" /> {door ? "Refresh list" : "Download guest list"}</Button>
        {pending > 0 && <Button variant="ghost" onClick={runSync} loading={sync.isPending} disabled={!online}><RefreshCw className="h-4 w-4" aria-hidden="true" /> Send {pending} now</Button>}
        {door && <Button variant="ghost" onClick={remove}><Trash2 className="h-4 w-4" aria-hidden="true" /> Remove from this phone</Button>}
      </div>
      {note && <p role="status" className="text-sm font-semibold text-success">{note}</p>}
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
      {door && <p className="text-xs text-text-muted">Offline, a ticket sold after you downloaded the list will not be found. Refresh the list again before the doors open.</p>}
    </section>
  );
}
