/* Monologues Panel */
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Film, Plus, Trash2 } from "lucide-react";

import { YouTube } from "@/components/ui/BrandIcons";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import Panel from "@/StudioDashboard/components/Panel";
import { monologuesResource, publicTalentQueries, useCollection } from "@/store/tanstackStore/queries/admin";
import MonologueForm from "./MonologueForm";

/** Showcase clips shown under "Monologues" on each public talent page. */
export default function MonologuesPanel() {
  const monologues = useCollection(monologuesResource);
  const { data: talent = [] } = useQuery(publicTalentQueries.list());
  // Talent IDs to first names, for each row's label.
  const names = useMemo(() => new Map(talent.map((t) => [t.talentId, t.firstName])), [talent]);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);

  const add = async (values) => {
    setError("");
    try {
      await monologues.create(values);
      setAdding(false);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Panel title={`Monologues (${monologues.items.length})`} className="mt-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm text-text-muted">Clips on each public talent page: a YouTube link or an uploaded video.</p>
        <Button onClick={() => setAdding(true)} className="shrink-0"><Plus className="h-4 w-4" aria-hidden="true" /> Add</Button>
      </div>
      <ul className="flex flex-col divide-y divide-border-default">
        {monologues.items.map((m) => (
          <li key={m.id} className="flex items-center gap-3 py-3">
            {/* Where the clip lives: YouTube or an uploaded file. */}
            {m.source === "youtube" ? <YouTube className="h-5 w-5 shrink-0 text-danger" aria-label="YouTube" /> : <Film className="h-5 w-5 shrink-0 text-brand" aria-label="Upload" />}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-text-primary">{m.title}</span>
              <span className="block text-xs text-text-muted"><span className="font-mono">{m.talentId}</span> · {names.get(m.talentId) ?? "Unknown talent"}</span>
            </span>
            {/* Opens the public talent page in a new tab, to check the clip in place. */}
            <a href={`/profile/${m.talentId.toLowerCase()}`} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-brand hover:underline">Open page</a>
            <button type="button" onClick={() => setRemoving(m)} aria-label={`Remove ${m.title}`} className="grid h-10 w-10 place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <Modal isOpen={adding} onClose={() => setAdding(false)} title="Add a monologue">
        {error && <p role="alert" className="mb-4 text-sm font-semibold text-danger">{error}</p>}
        <MonologueForm talent={talent} onSubmit={add} saving={monologues.isSaving} />
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          await monologues.remove(removing.id);
          setRemoving(null);
        }}
        loading={monologues.isRemoving}
        itemName={removing?.title}
        itemDetail={removing?.talentId}
      />
    </Panel>
  );
}
