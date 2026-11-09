/* Gallery Card */
import Icon from "@/components/ui/Icon";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";

const GalleryCard = ({ item, onEdit, onToggleVisibility, onDelete, busy = false }) => (
  <div className="relative group bg-surface-card border border-border-subtle rounded-xl overflow-hidden shadow-lg hover:border-brand/40 transition-all duration-300">
    <img
      src={item.image}
      alt={item.title}
      className="w-full h-40 sm:h-52 object-cover group-hover:scale-105 transition-transform duration-500"
    />

    {/* Hover Overlay (desktop only) */}
    <div className="absolute inset-0 bg-surface-primary/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:flex flex-col items-center justify-center gap-3 p-4">
      <h4 className="text-text-primary font-bold text-sm text-center leading-tight">
        {item.title}
      </h4>
      <span className="px-3 py-1 bg-brand/20 text-brand rounded-full text-xs font-bold uppercase tracking-widest">
        {item.category}
      </span>
      <div className="flex gap-3 mt-2">
        <button
          onClick={() => onEdit(item)}
          className="p-2 bg-surface-card border border-border-subtle rounded-lg text-text-primary hover:bg-brand hover:text-surface-primary transition-colors cursor-pointer"
          title="Edit"
        >
          <Icon icon={Pencil} className="w-5 h-5" />
        </button>
        <button
          onClick={() => onToggleVisibility(item.id)}
          disabled={busy}
          className={`p-2 border rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${item.status === "Visible" ? "bg-success-muted text-success border-success/20 hover:bg-success hover:text-surface-primary" : "bg-danger-muted text-danger border-danger/20 hover:bg-danger hover:text-surface-primary"}`}
          title={item.status === "Visible" ? "Hide" : "Show"}
        >
          <Icon
            icon={
              item.status === "Visible"
                ? Eye
                : EyeOff
            }
            className="w-5 h-5"
          />
        </button>
        <button
          onClick={() => onDelete(item)}
          className="p-2 bg-danger-muted text-danger border border-danger/20 rounded-lg hover:bg-danger hover:text-surface-primary transition-colors cursor-pointer"
          title="Delete"
        >
          <Icon icon={Trash2} className="w-5 h-5" />
        </button>
      </div>
    </div>

    {/* Status Badge */}
    <div className="absolute top-2 right-2">
      <span
        className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-widest ${item.status === "Visible" ? "bg-success-muted text-success border border-success/20" : "bg-danger-muted text-danger border border-danger/20"}`}
      >
        {item.status}
      </span>
    </div>

    {/* Mobile Action Bar (always visible on small screens) */}
    <div className="sm:hidden flex items-center justify-between p-2.5 border-t border-border-subtle bg-surface-card">
      <div className="flex flex-col min-w-0">
        <h4 className="text-text-primary font-bold text-xs truncate">
          {item.title}
        </h4>
        <span className="text-text-muted text-xs">{item.category}</span>
      </div>
      <div className="flex gap-1.5 shrink-0">
        <button
          onClick={() => onEdit(item)}
          className="p-1.5 bg-surface-primary border border-border-subtle rounded-md text-text-muted hover:text-brand transition-colors cursor-pointer"
        >
          <Icon icon={Pencil} className="w-4 h-4" />
        </button>
        <button
          onClick={() => onToggleVisibility(item.id)}
          disabled={busy}
          className={`p-1.5 border rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${item.status === "Visible" ? "text-success border-success/20" : "text-danger border-danger/20"}`}
        >
          <Icon
            icon={
              item.status === "Visible"
                ? Eye
                : EyeOff
            }
            className="w-4 h-4"
          />
        </button>
        <button
          onClick={() => onDelete(item)}
          className="p-1.5 text-danger border border-danger/20 rounded-md hover:bg-danger hover:text-surface-primary transition-colors cursor-pointer"
        >
          <Icon icon={Trash2} className="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
);

export default GalleryCard;
