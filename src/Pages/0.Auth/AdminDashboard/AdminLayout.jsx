import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Icon } from "@iconify/react";
import Logo from "../../../assets/Images/Logo.png";

const AdminLayout = () => {
  return (
    <div className="flex h-screen bg-[#0a0a0a] font-sans text-white overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#111111] border-r border-gray-800 flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-800 flex items-center justify-center">
          <img src={Logo} alt="The Artistry360" className="h-10 w-auto" />
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-2">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${isActive ? "bg-[#f67d12] text-black font-bold" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`
            }
          >
            <Icon icon="mdi:view-dashboard" className="w-5 h-5" />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/classes"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${isActive ? "bg-[#f67d12] text-black font-bold" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`
            }
          >
            <Icon icon="mdi:book-open-page-variant" className="w-5 h-5" />
            <span>Manage Classes</span>
          </NavLink>

          <NavLink
            to="/admin/users"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${isActive ? "bg-[#f67d12] text-black font-bold" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`
            }
          >
            <Icon icon="mdi:account-group" className="w-5 h-5" />
            <span>Manage Users</span>
          </NavLink>
        </nav>

        <div className="p-4 border-t border-gray-800">
          <NavLink
            to="/login"
            className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-[#f67d12] transition-colors"
          >
            <Icon icon="mdi:logout" className="w-5 h-5" />
            <span>Logout</span>
          </NavLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Navbar Menu (Mobile Hamburger / Admin Profile) */}
        <header className="h-16 bg-[#111111] border-b border-gray-800 flex items-center justify-between px-6">
          <div className="md:hidden text-white">
            <Icon icon="mdi:menu" className="w-6 h-6" />
          </div>
          <div className="hidden md:flex flex-1">
            <h2 className="text-gray-300 font-bold tracking-widest uppercase text-sm">
              Admin Portal
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <Icon
              icon="mdi:bell-outline"
              className="w-5 h-5 text-gray-400 cursor-pointer hover:text-white transition-colors"
            />
            <div className="w-8 h-8 rounded-full bg-[#f67d12] flex items-center justify-center text-black font-bold cursor-pointer">
              A
            </div>
          </div>
        </header>

        {/* Dynamic Page Output */}
        <div className="p-6 md:p-10 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
