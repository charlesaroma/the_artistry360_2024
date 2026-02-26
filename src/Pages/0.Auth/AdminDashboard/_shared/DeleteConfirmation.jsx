import React from "react";
import { Icon } from "@iconify/react";
import AdminModal from "./AdminModal";

/**
 * Reusable delete confirmation dialog.
 *
 * @param {boolean} isOpen
 * @param {Function} onClose
 * @param {Function} onConfirm - Called when user confirms deletion
 * @param {string} itemName - Name of the item to delete (displayed in bold)
 * @param {string} [itemDetail] - Optional extra detail shown in parentheses
 */
const DeleteConfirmation = ({
  isOpen,
  onClose,
  onConfirm,
  itemName,
  itemDetail,
}) => (
  <AdminModal isOpen={isOpen} onClose={onClose} title="Confirm Deletion">
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="w-16 h-16 rounded-full bg-danger-muted flex items-center justify-center">
        <Icon icon="mdi:alert-outline" className="w-8 h-8 text-danger" />
      </div>
      <p className="text-text-secondary text-sm">
        Are you sure you want to delete{" "}
        <strong className="text-text-primary">{itemName}</strong>
        {itemDetail && <> ({itemDetail})</>}? This action cannot be undone.
      </p>
      <div className="flex gap-4 w-full">
        <button
          onClick={onClose}
          className="flex-1 py-3 border border-border-subtle rounded-xl text-text-secondary font-bold text-sm hover:bg-surface-card transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 py-3 bg-danger text-white rounded-xl font-bold text-sm hover:brightness-110 transition-all cursor-pointer"
        >
          Delete
        </button>
      </div>
    </div>
  </AdminModal>
);

export default DeleteConfirmation;
