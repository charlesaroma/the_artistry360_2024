import React from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { dashboardStats, recentInquiries } from "./homeData";
import AdminTable from "../_shared/AdminTable";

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
const statRoutes = [null, "/admin/talent", "/admin/voting", "/admin/news"];

const DashboardHome = () => {
  {
    /* ─── Navigation Hook ─── */
  }
  const navigate = useNavigate();

  return (
    <div className="w-full flex flex-col gap-8">
      {/* ─── Header ─── */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-text-primary mb-2">
          Dashboard Overview
        </h1>
        <p className="text-text-muted text-sm">
          Welcome back to The Artistry360 admin portal.
        </p>
      </div>

      {/* ─── Stats Grid ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {dashboardStats.map((stat, idx) => (
          <div
            key={idx}
            onClick={() => statRoutes[idx] && navigate(statRoutes[idx])}
            className={`bg-surface-card p-6 rounded-md border border-border-subtle flex items-center justify-between shadow-lg transition-all duration-200 ${statRoutes[idx] ? "cursor-pointer hover:border-brand/40 hover:shadow-brand/10" : ""}`}
          >
            <div className="flex flex-col">
              <span className="text-text-muted text-xs font-bold uppercase tracking-widest mb-2">
                {stat.title}
              </span>
              <span className="text-text-primary text-3xl font-bold">
                {stat.value}
              </span>
            </div>
            <div
              className={`p-4 rounded-full bg-surface-primary ${stat.colorClass} bg-opacity-30 border border-border-subtle`}
            >
              <Icon icon={stat.icon} className={`w-8 h-8 ${stat.colorClass}`} />
            </div>
          </div>
        ))}
      </div>

      {/* ─── Recent Inquiries Table ─── */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-text-primary font-bold font-serif tracking-widest uppercase text-sm">
            Recent Inquiries
          </h3>
          <button
            onClick={() => navigate("/admin/talent")}
            className="text-brand text-xs font-bold hover:underline cursor-pointer"
          >
            View All
          </button>
        </div>
        <AdminTable
          columns={inquiryColumns}
          data={recentInquiries}
          enablePagination={false}
          enableSorting={false}
        />
      </div>
    </div>
  );
};

export default DashboardHome;
