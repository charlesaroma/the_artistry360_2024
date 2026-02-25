import React from "react";
import { Icon } from "@iconify/react";

const DashboardHome = () => {
  // Mock Data for statistics
  const stats = [
    {
      title: "Total Masterclass Students",
      value: "248",
      icon: "mdi:school",
      color: "text-blue-500",
    },
    {
      title: "Active Alumni",
      value: "1,420",
      icon: "mdi:account-school",
      color: "text-green-500",
    },
    {
      title: "New Inquiries",
      value: "34",
      icon: "mdi:email-outline",
      color: "text-yellow-500",
    },
    {
      title: "Upcoming Events",
      value: "12",
      icon: "mdi:calendar-star",
      color: "text-purple-500",
    },
  ];

  return (
    <div className="w-full flex flex-col gap-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-white mb-2">
          Dashboard Overview
        </h1>
        <p className="text-gray-400 text-sm">
          Welcome back to The Artistry360 admin portal.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="bg-[#1a1a1a] p-6 rounded-md border border-gray-800 flex items-center justify-between shadow-lg"
          >
            <div className="flex flex-col">
              <span className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
                {stat.title}
              </span>
              <span className="text-white text-3xl font-bold">
                {stat.value}
              </span>
            </div>
            <div
              className={`p-4 rounded-full bg-black ${stat.color} bg-opacity-30 border border-gray-800`}
            >
              <Icon icon={stat.icon} className={`w-8 h-8 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity Table (Placeholder) */}
      <div className="w-full bg-[#1a1a1a] rounded-md border border-gray-800 overflow-hidden shadow-lg mt-4">
        <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-[#111111]">
          <h3 className="text-white font-bold font-serif tracking-widest uppercase text-sm">
            Recent Student Inquiries
          </h3>
          <button className="text-[#f67d12] text-xs font-bold hover:underline">
            View All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#151515] text-gray-400 text-xs uppercase tracking-widest">
                <th className="px-6 py-4 font-bold border-b border-gray-800">
                  Name
                </th>
                <th className="px-6 py-4 font-bold border-b border-gray-800">
                  Email
                </th>
                <th className="px-6 py-4 font-bold border-b border-gray-800">
                  Interest
                </th>
                <th className="px-6 py-4 font-bold border-b border-gray-800 text-right">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-300">
              <tr className="hover:bg-black/30 transition-colors">
                <td className="px-6 py-4 border-b border-gray-800">
                  Sarah Jenkins
                </td>
                <td className="px-6 py-4 border-b border-gray-800">
                  sarah.j@example.com
                </td>
                <td className="px-6 py-4 border-b border-gray-800">
                  <span className="px-2 py-1 bg-[#f67d12]/20 text-[#f67d12] rounded-full text-xs font-bold">
                    Acting Tier 1
                  </span>
                </td>
                <td className="px-6 py-4 border-b border-gray-800 text-right text-gray-500">
                  2 mins ago
                </td>
              </tr>
              <tr className="hover:bg-black/30 transition-colors">
                <td className="px-6 py-4 border-b border-gray-800">
                  Michael Oweyo
                </td>
                <td className="px-6 py-4 border-b border-gray-800">
                  m.oweyo@test.io
                </td>
                <td className="px-6 py-4 border-b border-gray-800">
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-bold">
                    Photography
                  </span>
                </td>
                <td className="px-6 py-4 border-b border-gray-800 text-right text-gray-500">
                  3 hours ago
                </td>
              </tr>
              <tr className="hover:bg-black/30 transition-colors">
                <td className="px-6 py-4">Esther Kagwa</td>
                <td className="px-6 py-4">estherk@domain.ug</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-bold">
                    General Inquiry
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-gray-500">
                  Yesterday
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
