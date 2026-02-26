import React from "react";

const CampaignDetail = ({ campaign, onToggleStatus, onClose }) => {
  if (!campaign) return null;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">
            Status
          </span>
          <span
            className={`text-sm font-bold ${campaign.status === "Live" ? "text-success" : "text-text-muted"}`}
          >
            {campaign.status}
          </span>
        </div>
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">
            End Date
          </span>
          <span className="text-sm text-text-primary">{campaign.end}</span>
        </div>
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">
            Participants
          </span>
          <span className="text-sm text-text-primary font-bold">
            {campaign.participants}
          </span>
        </div>
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">
            Total Votes
          </span>
          <span className="text-sm font-mono text-text-primary">
            {campaign.votes.toLocaleString()}
          </span>
        </div>
      </div>
      <div className="bg-success/10 border border-success/20 rounded-xl p-4 flex items-center justify-between">
        <span className="text-success text-xs uppercase tracking-widest font-bold">
          Premium Revenue
        </span>
        <span className="text-success text-xl font-bold font-mono">
          {campaign.revenue}
        </span>
      </div>
      <button
        onClick={() => {
          onToggleStatus(campaign.id);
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
