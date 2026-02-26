import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import Logo from "../../../../assets/Images/Logo.png";

const sidebarLinks = [
  { to: "/admin", label: "Dashboard", icon: "mdi:view-dashboard", end: true },
  { to: "/admin/talent", label: "Manage Talent", icon: "mdi:account-star" },
  { to: "/admin/voting", label: "Voting Events", icon: "mdi:vote" },
  {
    to: "/admin/news",
    label: "News & Events",
    icon: "mdi:newspaper-variant-outline",
  },
  {
    to: "/admin/gallery",
    label: "Gallery",
    icon: "mdi:image-multiple-outline",
  },
];

const AdminLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-md transition-colors cursor-pointer ${isActive ? "bg-brand text-surface-primary font-bold" : "text-text-muted hover:bg-surface-card hover:text-text-primary"}`;

  const handleLogout = () => {
    setMobileMenuOpen(false);
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-surface-secondary font-sans text-text-primary overflow-hidden">
      {/* ── Desktop Sidebar ── */}
      <aside className="w-64 bg-surface-elevated border-r border-border-subtle flex-col hidden md:flex">
        <div className="p-6 border-b border-border-subtle flex items-center justify-center">
          <img src={Logo} alt="The Artistry360" className="h-10 w-auto" />
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          {sidebarLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end || false}
              className={linkClass}
            >
              <Icon icon={link.icon} className="w-5 h-5" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-border-subtle">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-text-muted hover:text-brand transition-colors cursor-pointer"
          >
            <Icon icon="mdi:logout" className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Mobile Sidebar Overlay ── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <aside className="absolute left-0 top-0 h-full w-72 bg-surface-elevated border-r border-border-subtle flex flex-col animate-[slideIn_0.2s_ease-out]">
            <div className="p-6 border-b border-border-subtle flex items-center justify-between">
              <img src={Logo} alt="The Artistry360" className="h-10 w-auto" />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-text-muted hover:text-text-primary cursor-pointer"
              >
                <Icon icon="mdi:close" className="w-6 h-6" />
              </button>
            </div>
            <nav className="flex-1 p-4 flex flex-col gap-2">
              {sidebarLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end || false}
                  className={linkClass}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon icon={link.icon} className="w-5 h-5" />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="p-4 border-t border-border-subtle">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-text-muted hover:text-brand transition-colors cursor-pointer"
              >
                <Icon icon="mdi:logout" className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ── Main Content Area ── */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-16 bg-surface-elevated border-b border-border-subtle flex items-center justify-between px-6 shrink-0">
          <button
            className="md:hidden text-text-primary cursor-pointer"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Icon icon="mdi:menu" className="w-6 h-6" />
          </button>
          <div className="hidden md:flex flex-1">
            <h2 className="text-text-secondary font-bold tracking-widest uppercase text-sm">
              Admin Portal
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative cursor-pointer">
              <Icon
                icon="mdi:bell-outline"
                className="w-5 h-5 text-text-muted hover:text-text-primary transition-colors"
              />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-brand rounded-full"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-surface-primary font-bold cursor-pointer">
              A
            </div>
          </div>
        </header>
        <div className="p-6 md:p-10 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
