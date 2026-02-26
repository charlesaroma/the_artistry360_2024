import React from "react";
import ReactDOM from "react-dom";
import { Icon } from "@iconify/react";

const AdminModal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-surface-primary/80 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-surface-elevated/90 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0_32px_120px_rgba(0,0,0,0.5)] overflow-hidden transform transition-all animate-in fade-in zoom-in duration-300">
        {/* Glow Decor */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-brand/20 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between p-6 md:p-8 border-b border-white/5 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-6 bg-brand rounded-full shadow-[0_0_15px_rgba(246,125,18,0.4)]"></div>
            <h3 className="text-xl font-bold text-text-primary tracking-tight font-sans italic">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-text-muted hover:text-brand hover:bg-brand/5 rounded-xl transition-all duration-300 cursor-pointer"
          >
            <Icon icon="mdi:close" className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 max-h-[75vh] overflow-y-auto relative z-10 custom-scrollbar">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default AdminModal;
