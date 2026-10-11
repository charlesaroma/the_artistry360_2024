import StudioSelect from "@/StudioDashboard/components/StudioSelect";

const inputClass =
  "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
const labelClass =
  "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

const field = (label, hint, children) => (
  <div className="flex flex-col gap-1">
    <label className={labelClass}>{label}</label>
    {children}
    {hint && <p className="text-[11px] text-text-muted">{hint}</p>}
  </div>
);

const CampaignForm = ({ formData, setFormData, onSubmit }) => (
  <form onSubmit={onSubmit} className="flex flex-col gap-5">
    {field("Campaign Title", null,
      <input
        className={inputClass}
        value={formData.title}
        onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
        required
        placeholder="e.g. Rising Star Challenge"
      />
    )}

    {field("End Date", null,
      <input
        type="date"
        className={inputClass + " cursor-pointer"}
        value={formData.end}
        onChange={(e) => setFormData((p) => ({ ...p, end: e.target.value }))}
        required
      />
    )}

    {field("Initial Status", null,
      <StudioSelect
        value={formData.status}
        onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
      >
        <option value="Live">Live</option>
        <option value="Completed">Completed</option>
      </StudioSelect>
    )}

    <div className="border-t border-border-subtle pt-4">
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-text-muted">Pricing</p>
      <div className="grid grid-cols-2 gap-4">
        {field("Vote Price (UGX)", "Per individual vote",
          <input
            type="number"
            min="1"
            className={inputClass}
            value={formData.votePriceUGX}
            onChange={(e) => setFormData((p) => ({ ...p, votePriceUGX: e.target.value }))}
            required
            placeholder="500"
          />
        )}
        {field("VIP Package Price (UGX)", "One-time per voter",
          <input
            type="number"
            min="1"
            className={inputClass}
            value={formData.vipPriceUGX}
            onChange={(e) => setFormData((p) => ({ ...p, vipPriceUGX: e.target.value }))}
            required
            placeholder="90000"
          />
        )}
        {field("VIP Daily Votes", "Votes per day for VIP voters",
          <input
            type="number"
            min="1"
            max="100"
            className={inputClass}
            value={formData.vipDailyVotes}
            onChange={(e) => setFormData((p) => ({ ...p, vipDailyVotes: e.target.value }))}
            required
            placeholder="10"
          />
        )}
      </div>
    </div>

    <button
      type="submit"
      className="w-full bg-success text-surface-primary py-3 rounded-xl font-bold text-sm uppercase tracking-widest hover:brightness-110 transition-all cursor-pointer mt-2"
    >
      Launch Campaign
    </button>
  </form>
);

export default CampaignForm;
