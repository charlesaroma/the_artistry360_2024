/* Confirm Dialog */
import { OctagonAlert } from "lucide-react";

import Button from "./Button";
import Modal from "./Modal";

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  itemName,
  itemDetail,
  confirmLabel = "Delete",
  loading = false,
}) {
  return (
    // Can't be dismissed mid-delete, so the request can't be abandoned halfway.
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm" dismissable={!loading}>
      <div className="flex flex-col items-center text-center">
        <div className="mb-6 grid h-16 w-16 place-items-center rounded-2xl border border-danger/20 bg-danger/10">
          <OctagonAlert className="h-10 w-10 text-danger" aria-hidden="true" />
        </div>
        <p className="mb-8 text-sm leading-relaxed text-text-secondary">
          Remove <span className="font-bold text-danger">{itemName || "this item"}</span>?
          {/* What else goes with it, e.g. linked records. */}
          {itemDetail && (
            <span className="mt-1 block text-xs font-bold uppercase tracking-widest text-text-muted">({itemDetail})</span>
          )}
          <br />
          This cannot be undone.
        </p>
        <div className="flex w-full flex-col gap-3">
          <Button variant="danger" onClick={onConfirm} loading={loading} className="w-full">{confirmLabel}</Button>
          <Button variant="ghost" onClick={onClose} disabled={loading} className="w-full">Cancel</Button>
        </div>
      </div>
    </Modal>
  );
}
