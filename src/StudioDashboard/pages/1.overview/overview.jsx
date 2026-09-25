import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getOverview } from "@/services/studio/overviewApi";
import PageLoader from "@/components/ui/PageLoader";
import StudioTable from "@/StudioDashboard/components/StudioTable";
import Icon from "@/components/ui/Icon";

// ─── Column Definitions for Recent Inquiries Table ───
const inquiryColumns = [
  {
    accessorKey: "name",
    header: "Name",
    meta: { cellClass: "text-sm text-text-primary font-medium" },
  },
  {
    accessorKey: "email",
    header: "Email",
    meta: { cellClass: "text-sm text-text-secondary" },
  },
  {
    accessorKey: "interest",
    header: "Interest",
    cell: ({ row }) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-bold ${row.original.interestColor}`}
      >
        {row.original.interest}
      </span>
    ),
  },
  {
    accessorKey: "time",
    header: "Date",
    meta: {
      headerClass: "text-text-muted text-right",
      cellClass: "text-sm text-text-muted text-right",
    },
  },
];

// ─── Quick Links for Stats Cards ───
const statRoutes = [null, "/studio/talent", "/studio/voting", null];

const StudioOverview = () => {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ["studio", "overview"], queryFn: getOverview });
  if (isLoading || !data) return <PageLoader className="min-h-[60vh]" />;
  const { dashboardStats, quickActions, recentActivity, recentInquiries } = data;

  return (
    <div className="w-full flex flex-col gap-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">
            Dashboard Overview
          </h1>
          <p className="text-text-muted text-sm">
            Welcome back to The Artistry360 Studio.
          </p>
        </div>
        <p className="text-text-muted text-xs">
          Last updated:{" "}
          {new Date().toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>

      {/* ─── Stats Grid ─── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {dashboardStats.map((stat, idx) => (
          <div
            key={idx}
            onClick={() => statRoutes[idx] && navigate(statRoutes[idx])}
            className={`bg-surface-card p-4 rounded-lg border border-border-subtle flex flex-col gap-3 shadow-sm transition-all duration-200 ${statRoutes[idx] ? "cursor-pointer hover:border-brand/40 hover:shadow-lg" : ""}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-text-muted text-[11px] font-bold uppercase tracking-widest">
                {stat.title}
              </span>
              <div
                className={`w-8 h-8 rounded-lg bg-surface-primary flex items-center justify-center border border-border-subtle`}
              >
                <Icon
                  icon={stat.icon}
                  className={`w-4 h-4 ${stat.colorClass}`}
                />
              </div>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-text-primary text-2xl font-bold">
                {stat.value}
              </span>
              <span
                className={`text-[11px] font-semibold ${stat.changeType === "up" ? "text-success" : "text-text-muted"}`}
              >
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Quick Actions + Activity Feed Row ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* ─── Quick Actions Panel ─── */}
        <div className="bg-surface-card p-4 rounded-lg border border-border-subtle shadow-sm">
          <h3 className="text-text-primary font-bold text-xs uppercase tracking-widest mb-3">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.route)}
                className="flex items-center gap-2.5 p-3 bg-surface-primary rounded-lg border border-border-subtle hover:border-brand/30 hover:bg-surface-card transition-all duration-200 cursor-pointer group"
              >
                <Icon
                  icon={action.icon}
                  className={`w-4 h-4 ${action.color}`}
                />
                <span className="text-text-secondary text-xs font-semibold group-hover:text-text-primary transition-colors">
                  {action.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ─── Activity Feed ─── */}
        <div className="lg:col-span-2 bg-surface-card p-4 rounded-lg border border-border-subtle shadow-sm">
          <h3 className="text-text-primary font-bold text-xs uppercase tracking-widest mb-3">
            Recent Activity
          </h3>
          <div className="flex flex-col gap-0">
            {recentActivity.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 py-2.5 border-b border-border-subtle last:border-0"
              >
                <div
                  className={`w-7 h-7 shrink-0 rounded-md bg-surface-primary flex items-center justify-center border border-border-subtle mt-0.5`}
                >
                  <Icon
                    icon={item.icon}
                    className={`w-3.5 h-3.5 ${item.color}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">
                    {item.action}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {item.detail}
                  </p>
                </div>
                <span className="text-[11px] text-text-muted shrink-0 mt-0.5">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Recent Inquiries Table ─── */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-text-primary font-bold text-xs uppercase tracking-widest">
            Recent Inquiries
          </h3>
          <button
            onClick={() => navigate("/studio/talent")}
            className="text-brand text-xs font-bold hover:underline cursor-pointer"
          >
            View All
          </button>
        </div>
        <StudioTable
          columns={inquiryColumns}
          data={recentInquiries}
          enablePagination={false}
          enableSorting={false}
        />
      </div>
    </div>
  );
};

export default StudioOverview;
