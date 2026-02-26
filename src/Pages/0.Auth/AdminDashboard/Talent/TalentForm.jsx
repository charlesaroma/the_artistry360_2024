import React from "react";

const inputClass =
  "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
const labelClass =
  "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

/**
 * Shared form for Add / Edit Talent modals.
 */
const TalentForm = ({ formData, setFormData, onSubmit, submitLabel }) => (
  <form onSubmit={onSubmit} className="flex flex-col gap-5">
    <div className="flex flex-col">
      <label className={labelClass}>Public Alias</label>
      <input
        className={inputClass}
        value={formData.publicName}
        onChange={(e) =>
          setFormData((p) => ({ ...p, publicName: e.target.value }))
        }
        required
        placeholder="e.g. Namu K."
      />
    </div>
    <div className="flex flex-col">
      <label className={labelClass}>Real Name (Private)</label>
      <input
        className={inputClass}
        value={formData.realName}
        onChange={(e) =>
          setFormData((p) => ({ ...p, realName: e.target.value }))
        }
        required
        placeholder="e.g. Namubiru Ketty"
      />
    </div>
    <div className="flex flex-col">
      <label className={labelClass}>Status</label>
      <select
        className={inputClass + " cursor-pointer"}
        value={formData.status}
        onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
      >
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
        <option value="Pending">Pending</option>
      </select>
    </div>
    <div className="flex flex-col">
      <label className={labelClass}>Recent Project</label>
      <input
        className={inputClass}
        value={formData.recentProject}
        onChange={(e) =>
          setFormData((p) => ({ ...p, recentProject: e.target.value }))
        }
        placeholder="e.g. Neon Nights"
      />
    </div>
    <button
      type="submit"
      className="w-full bg-brand text-surface-primary py-3 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-brand-light transition-colors cursor-pointer mt-2"
    >
      {submitLabel}
    </button>
  </form>
);

export default TalentForm;
