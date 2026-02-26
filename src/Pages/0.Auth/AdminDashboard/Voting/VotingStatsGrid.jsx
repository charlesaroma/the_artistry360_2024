import React from "react";
import { Icon } from "@iconify/react";

const VotingStatsGrid = ({ stats }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
    {stats.map((stat, idx) => (
      <div
        key={idx}
        className="bg-surface-card border border-border-subtle p-6 rounded-2xl flex items-center justify-between"
      >
        <div className="flex flex-col">
          <span className="text-text-muted text-xs font-bold uppercase tracking-widest mb-2">
            {stat.label}
          </span>
          <span className="text-text-primary text-3xl font-bold">
            {stat.value}
          </span>
        </div>
        <div className={`p-4 rounded-full ${stat.bgClass} border`}>
          <Icon icon={stat.icon} className={`w-8 h-8 ${stat.colorClass}`} />
        </div>
      </div>
    ))}
  </div>
);

export default VotingStatsGrid;
