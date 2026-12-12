/* Add Many People */
import { useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { useAddPeople } from "@/store/tanstackStore/queries/admin";
import { KINDS } from "./personKinds";

/** "Name" or "Name, Role" per line; repeats in the box are dropped (any letter case). */
function parse(text) {
  const seen = new Set();
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    const [rawName, ...rest] = line.split(",");
    const name = rawName.trim().replace(/\s+/g, " ");
    const role = rest.join(",").trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    rows.push({ name: name.slice(0, 80), role: role.slice(0, 40) });
  }
  return rows;
}

/** Paste the regular crew (or cast) in one go. Anyone already on the list is skipped. */
export default function AddManyPeople({ isOpen, onClose }) {
  const [text, setText] = useState("");
  const [kind, setKind] = useState("crew");
  const [note, setNote] = useState("");
  const add = useAddPeople();
  const rows = parse(text);

  const close = () => {
    setText("");
    setNote("");
    onClose();
  };
  const submit = async () => {
    setNote("");
    const { skipped } = await add.mutateAsync(rows.map((r) => ({ name: r.name, kind, roles: kind !== "cast" && r.role ? [r.role] : [] })));
    if (!skipped.length) return close();
    setText(skipped.join("\n"));
    setNote(`Not added (already on the list, or couldn't be saved): ${skipped.join(", ")}.`);
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="Add many people" dismissable={!add.isPending}>
      <div className="flex flex-col gap-5">
        <Field
          label="Names, one per line"
          as="textarea"
          rows={8}
          input={{ value: text, onChange: (e) => setText(e.target.value), placeholder: "Aisha Nakamura, Director\nBrian Okello, Editor\nClara Mutesi" }}
          hint={kind === "cast" ? "One name per line." : "One per line, with their usual role after a comma (optional)."}
        />
        <Field label="They work as" options={KINDS} input={{ value: kind, onChange: (e) => setKind(e.target.value) }} />
        {note && <p role="alert" className="text-sm font-semibold text-warning">{note}</p>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={submit} loading={add.isPending} disabled={!rows.length} className="flex-1">
            {rows.length ? `Add ${rows.length} ${rows.length === 1 ? "person" : "people"}` : "Add people"}
          </Button>
          <Button variant="ghost" onClick={close} disabled={add.isPending} className="flex-1">Cancel</Button>
        </div>
      </div>
    </Modal>
  );
}
