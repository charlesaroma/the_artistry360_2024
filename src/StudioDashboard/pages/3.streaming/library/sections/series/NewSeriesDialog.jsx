/* New Series Dialog */
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { createSeries, titleQueries } from "@/store/tanstackStore/queries/admin";

/** Names a new series; the editor then opens on its Episodes tab. */
export default function NewSeriesDialog({ onClose, onCreated }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError("Give the series a name.");
    setBusy(true);
    try {
      const series = await createSeries({ title: name.trim() });
      // Wait for the library to refetch so the new series is in the table before the editor opens.
      await queryClient.invalidateQueries({ queryKey: titleQueries.all() });
      onCreated(series);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    // Can't be dismissed while the series is being created.
    <Modal isOpen onClose={onClose} title="New series" size="sm" dismissable={!busy}>
      <form onSubmit={create} noValidate className="flex flex-col gap-5">
        <Field label="Series name" value={name} onChange={(e) => setName(e.target.value)} error={error} autoFocus hint="You'll add seasons and episodes next. It stays a draft until you publish it." />
        <Button type="submit" loading={busy} className="w-full">Create series</Button>
      </form>
    </Modal>
  );
}
