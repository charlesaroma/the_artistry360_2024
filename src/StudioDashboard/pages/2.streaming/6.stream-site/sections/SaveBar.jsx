/* Section Save Bar */
import { CircleCheck } from "lucide-react";

import Button from "@/components/ui/Button";

export default function SaveBar({ dirty, saving, saved, onSave, label = "Save" }) {
  return (
    <div className="mt-6 flex items-center justify-end gap-4">
      {saved && !dirty && (
        <span role="status" className="flex items-center gap-2 text-sm text-success"><CircleCheck className="h-4 w-4" aria-hidden="true" /> Saved</span>
      )}
      <Button onClick={onSave} loading={saving} disabled={!dirty}>{label}</Button>
    </div>
  );
}
