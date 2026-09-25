/* Setting Section */
import Icon from "@/components/ui/Icon";

export default function SettingSection({ icon, title, children }) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-lg bg-brand/10 p-2 text-brand">
          <Icon icon={icon} className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">{title}</h3>
      </div>
      {children}
    </div>
  );
}
