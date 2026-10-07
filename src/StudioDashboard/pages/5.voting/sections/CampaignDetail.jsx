import { useState, useEffect } from "react";
import { Plus, Trash2, User, ChevronDown, ChevronUp } from "lucide-react";

const CONTESTANTS_KEY = (id) => `a360:studio:contestants:${id}`;

function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; }
  catch { return fallback; }
}
function saveLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

const inputClass =
  "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";

const CampaignDetail = ({ campaign, onToggleStatus, onUpdate, onClose }) => {
  const [contestants, setContestants] = useState([]);
  const [showContestants, setShowContestants] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState("");

  useEffect(() => {
    if (!campaign?.id) return;
    setContestants(readLocal(CONTESTANTS_KEY(campaign.id), []));
  }, [campaign?.id]);

  if (!campaign) return null;

  const saveContestants = (updated) => {
    setContestants(updated);
    saveLocal(CONTESTANTS_KEY(campaign.id), updated);
    onUpdate?.({ participants: updated.length });
  };

  const addContestant = () => {
    if (!name.trim()) return;
    saveContestants([
      ...contestants,
      { id: `p_${Date.now()}`, name: name.trim(), photo: photo.trim() },
    ]);
    setName("");
    setPhoto("");
    setShowAddForm(false);
  };

  const removeContestant = (id) => {
    saveContestants(contestants.filter((c) => c.id !== id));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">Status</span>
          <span className={`text-sm font-bold ${campaign.status === "Live" ? "text-success" : "text-text-muted"}`}>
            {campaign.status}
          </span>
        </div>
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">End Date</span>
          <span className="text-sm text-text-primary">{campaign.end}</span>
        </div>
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">Contestants</span>
          <span className="text-sm text-text-primary font-bold">{contestants.length || campaign.participants}</span>
        </div>
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">Total Votes</span>
          <span className="text-sm font-mono text-text-primary">{campaign.votes.toLocaleString()}</span>
        </div>
      </div>

      {/* Pricing row */}
      {(campaign.votePriceUGX || campaign.vipPriceUGX) && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-surface-card border border-border-subtle rounded-xl p-3 text-center">
            <span className="text-text-muted text-[10px] uppercase tracking-widest font-bold block mb-0.5">Vote Price</span>
            <span className="text-xs font-mono font-bold text-text-primary">UGX {(campaign.votePriceUGX || 500).toLocaleString()}</span>
          </div>
          <div className="bg-surface-card border border-border-subtle rounded-xl p-3 text-center">
            <span className="text-text-muted text-[10px] uppercase tracking-widest font-bold block mb-0.5">VIP Price</span>
            <span className="text-xs font-mono font-bold text-amber-400">UGX {(campaign.vipPriceUGX || 90000).toLocaleString()}</span>
          </div>
          <div className="bg-surface-card border border-border-subtle rounded-xl p-3 text-center">
            <span className="text-text-muted text-[10px] uppercase tracking-widest font-bold block mb-0.5">VIP Votes/Day</span>
            <span className="text-xs font-mono font-bold text-amber-400">{campaign.vipDailyVotes || 10}</span>
          </div>
        </div>
      )}

      {/* Revenue */}
      <div className="bg-success/10 border border-success/20 rounded-xl p-4 flex items-center justify-between">
        <span className="text-success text-xs uppercase tracking-widest font-bold">Premium Revenue</span>
        <span className="text-success text-xl font-bold font-mono">{campaign.revenue}</span>
      </div>

      {/* Contestant management */}
      <div className="border border-border-subtle rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowContestants((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-bold text-text-primary hover:bg-surface-card transition-colors cursor-pointer"
        >
          <span>Contestants ({contestants.length || campaign.participants})</span>
          {showContestants ? <ChevronUp className="h-4 w-4 text-text-muted" /> : <ChevronDown className="h-4 w-4 text-text-muted" />}
        </button>

        {showContestants && (
          <div className="border-t border-border-subtle p-4 flex flex-col gap-3">
            {contestants.length === 0 && (
              <p className="text-xs text-text-muted text-center py-2">No contestants added yet.</p>
            )}

            {contestants.map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <div className="h-9 w-9 shrink-0 rounded-full overflow-hidden bg-surface-card border border-border-subtle flex items-center justify-center">
                  {c.photo ? (
                    <img src={c.photo} alt={c.name} className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-4 w-4 text-text-muted" />
                  )}
                </div>
                <span className="flex-1 text-sm text-text-primary truncate">{c.name}</span>
                <button
                  type="button"
                  onClick={() => removeContestant(c.id)}
                  className="p-1.5 text-text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors cursor-pointer"
                  aria-label={`Remove ${c.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}

            {showAddForm ? (
              <div className="flex flex-col gap-3 pt-2 border-t border-border-subtle mt-1">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-text-muted">Name</label>
                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contestant full name"
                    autoFocus
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-text-muted">Photo URL <span className="normal-case font-normal text-text-muted">(optional)</span></label>
                  <input
                    className={inputClass}
                    value={photo}
                    onChange={(e) => setPhoto(e.target.value)}
                    placeholder="https://…"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={addContestant}
                    disabled={!name.trim()}
                    className="flex-1 bg-brand text-surface-primary py-2.5 rounded-xl font-bold text-sm hover:bg-brand-light transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowAddForm(false); setName(""); setPhoto(""); }}
                    className="flex-1 border border-border-subtle py-2.5 rounded-xl font-bold text-sm text-text-secondary hover:bg-surface-card transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="flex items-center justify-center gap-2 w-full border border-dashed border-border-subtle py-2.5 rounded-xl text-sm font-bold text-text-muted hover:text-brand hover:border-brand/40 transition-colors cursor-pointer mt-1"
              >
                <Plus className="h-4 w-4" /> Add Contestant
              </button>
            )}
          </div>
        )}
      </div>

      {/* Status toggle */}
      <button
        onClick={() => {
          onToggleStatus(campaign);
          onClose();
        }}
        className="w-full py-3 border border-border-subtle rounded-xl text-text-primary font-bold text-sm hover:bg-surface-card transition-colors cursor-pointer mt-2"
      >
        {campaign.status === "Live" ? "End Campaign" : "Reactivate Campaign"}
      </button>
    </div>
  );
};

export default CampaignDetail;
