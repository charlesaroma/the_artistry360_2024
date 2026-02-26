import React from "react";
import ReactDOM from "react-dom";
import { Icon } from "@iconify/react";

const DeleteConfirmation = ({
  isOpen,
  onClose,
  onConfirm,
  itemName,
  itemDetail,
}) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-1100 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative w-full max-w-md bg-surface-elevated/90 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_32px_120px_rgba(220,38,38,0.2)] overflow-hidden transform transition-all animate-in fade-in zoom-in duration-300">
        {/* Warning Glow Decor */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-danger/20 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="p-8 flex flex-col items-center text-center relative z-10">
          {/* Warning Icon */}
          <div className="w-16 h-16 rounded-2xl bg-danger/10 flex items-center justify-center mb-6 border border-danger/20 shadow-[0_0_30px_rgba(220,38,38,0.1)]">
            <Icon
              icon="mdi:alert-rhombus-outline"
              className="w-10 h-10 text-danger animate-pulse"
            />
          </div>

          <h3 className="text-xl font-bold text-text-primary mb-2 font-sans italic tracking-tight">
            Confirm Deletion
          </h3>
          <p className="text-text-secondary text-sm leading-relaxed mb-8">
            Are you sure you want to remove{" "}
            <span className="text-danger font-bold italic">
              {itemName || "this item"}
            </span>
            ?
            {itemDetail && (
              <span className="block text-[10px] text-text-muted mt-1 uppercase tracking-widest font-bold">
                ({itemDetail})
              </span>
            )}
            <br />
            This action cannot be undone.
          </p>

          <div className="flex flex-col w-full gap-3">
            <button
              onClick={onConfirm}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-danger hover:bg-red-500 text-white rounded-xl font-bold text-xs tracking-widest uppercase transition-all duration-300 shadow-lg shadow-danger/20 cursor-pointer"
            >
              <Icon icon="mdi:delete-outline" className="w-4 h-4" />
              <span>Confirm Delete</span>
            </button>
            <button
              onClick={onClose}
              className="w-full py-3.5 bg-white/5 hover:bg-white/10 text-text-muted hover:text-text-primary rounded-xl font-bold text-xs tracking-widest uppercase transition-all duration-300 border border-white/5 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default DeleteConfirmation;
