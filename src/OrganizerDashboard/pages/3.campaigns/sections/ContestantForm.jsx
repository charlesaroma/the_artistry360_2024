/* Contestant Form */
import { useState } from "react";

import PhotoField from "@/components/dashboard/PhotoField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { nameFromFile } from "@/OrganizerDashboard/lib/csv";

const blank = { fullName: "", photo: "", bio: "" };

/** Add or edit one participant: full name (public), photo, short bio. */
export default function ContestantForm({ isOpen, initial, onClose, onSave }) {
  const [values, setValues] = useState(() => ({ ...blank, ...initial }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const editing = Boolean(initial?.id);

  const submit = async (e) => {
    e.preventDefault();
    if (!values.fullName.trim()) return setError("Enter the participant's name.");
    setError("");
    setBusy(true);
    try {
      await onSave({ fullName: values.fullName, photo: values.photo, bio: values.bio });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editing ? `Edit ${initial.fullName}` : "Add a participant"} dismissable={!busy}>
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <Field label="Full name" autoFocus input={{ value: values.fullName, onChange: (e) => setValues((v) => ({ ...v, fullName: e.target.value })), maxLength: 80 }} hint="Shown publicly on the leaderboard." />
        <PhotoField label="Photo" value={values.photo} onChange={(photo, fileName) => setValues((v) => ({ ...v, photo, fullName: v.fullName.trim() || !fileName ? v.fullName : nameFromFile(fileName) }))} aspect="aspect-[4/5]" maxWidth={600} hint="Portrait (4:5), face clearly visible. If the name is empty, it is taken from the file name." />
        <Field label="Short bio (optional)" as="textarea" rows={3} input={{ value: values.bio, onChange: (e) => setValues((v) => ({ ...v, bio: e.target.value })), maxLength: 400 }} hint="One or two lines: where they're from, what they do." />
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" loading={busy} className="flex-1">{editing ? "Save" : "Add participant"}</Button>
          <Button variant="ghost" onClick={onClose} disabled={busy} className="flex-1">Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}
