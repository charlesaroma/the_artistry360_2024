
const TabSwitcher = ({ active, onChange }) => {
  return (
    <div className="flex w-fit bg-surface-card/60 border border-border-default rounded-full p-1.5 backdrop-blur-sm mx-auto mb-10 shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
      {[
        { id: "ongoing", label: "Ongoing Campaigns" },
        { id: "finished", label: "Finished Campaigns" },
      ].map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
            active === tab.id
              ? "bg-brand text-surface-primary shadow-[0_0_12px_color-mix(in_oklab,var(--color-brand)_40%,transparent)]"
              : "text-text-secondary hover:text-text-primary hover:bg-surface-primary/50"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default TabSwitcher;
