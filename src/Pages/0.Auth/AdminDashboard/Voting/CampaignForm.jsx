import React from "react";

const inputClass =
  "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
const labelClass =
  "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

const CampaignForm = ({ formData, setFormData, onSubmit }) => (
  <form onSubmit={onSubmit} className="flex flex-col gap-5">
    <div className="flex flex-col">
      <label className={labelClass}>Campaign Title</label>
      <input
        className={inputClass}
        value={formData.title}
        onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
        required
        placeholder="e.g. Rising Star Challenge"
      />
    </div>
    <div className="flex flex-col">
      <label className={labelClass}>End Date</label>
      <input
        type="date"
        className={inputClass + " cursor-pointer"}
        value={formData.end}
        onChange={(e) => setFormData((p) => ({ ...p, end: e.target.value }))}
        required
      />
    </div>
    <div className="flex flex-col">
      <label className={labelClass}>Initial Status</label>
      <select
        className={inputClass + " cursor-pointer"}
        value={formData.status}
        onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
      >
        <option value="Live">Live</option>
        <option value="Completed">Completed</option>
      </select>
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
