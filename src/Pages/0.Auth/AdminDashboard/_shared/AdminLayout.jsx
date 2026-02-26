import React, { useState, useRef, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Icon } from "@iconify/react";
import Logo from "../../../../assets/Images/Logo.png";

// ─── Sidebar Navigation Data ───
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
  {
    to: "/admin/settings",
    label: "Settings",
    icon: "mdi:cog-outline",
  },
];

// ─── Notification Mock Data ───
const notifications = [
  {
    id: 1,
    text: "New inquiry from Nakamya Faith",
    time: "2 min ago",
    read: false,
  },
  {
    id: 2,
    text: "Voting campaign 'Rising Star' reached 10k votes",
    time: "1 hr ago",
    read: false,
  },
  {
    id: 3,
    text: "New talent Mwesigwa Paul added",
    time: "3 hrs ago",
    read: true,
  },
  { id: 4, text: "Gallery photo approved", time: "Yesterday", read: true },
];

// ─── Reusable Dropdown Hook ───
const useClickOutside = (ref, callback) => {
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) callback();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, callback]);
};

const AdminLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const mainRef = useRef(null);
  useClickOutside(notifRef, () => setNotifOpen(false));
  useClickOutside(profileRef, () => setProfileOpen(false));

  // ─── Scroll to top on route change ───
  const { pathname } = useLocation();
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [pathname]);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 cursor-pointer group relative overflow-hidden ${
      isActive
        ? "bg-brand text-surface-primary font-bold shadow-[0_0_20px_rgba(246,125,18,0.3)] scale-[1.02]"
        : "text-text-muted hover:bg-white/5 hover:text-text-primary"
    }`;

  const handleLogout = () => {
    setMobileMenuOpen(false);
    navigate("/login");
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex h-screen bg-surface-secondary font-sans text-text-primary overflow-hidden">
      {/* ── Desktop Sidebar ── */}
      <aside className="w-64 bg-surface-elevated/80 backdrop-blur-xl border-r border-white/5 flex-col hidden md:flex relative overflow-hidden z-120">
        {/* Glow Decor */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-brand/10 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="p-8 border-b border-white/5 flex items-center justify-center relative z-10">
          <img
            src={Logo}
            alt="The Artistry360"
            className="h-12 w-auto filter drop-shadow-[0_0_8px_rgba(246,125,18,0.2)]"
          />
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2.5 relative z-10 font-sans">
          {sidebarLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end || false}
              className={linkClass}
            >
              <Icon
                icon={link.icon}
                className="w-5 h-5 transition-transform group-hover:scale-110"
              />
              <span className="tracking-wide">{link.label}</span>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand rounded-l-full opacity-0 group-data-active:opacity-100 transition-opacity"></div>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5 relative z-10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-text-muted hover:text-brand hover:bg-brand/5 rounded-xl transition-all duration-300 cursor-pointer group"
          >
            <Icon
              icon="mdi:logout"
              className="w-5 h-5 group-hover:translate-x-1 transition-transform"
            />
            <span className="font-bold tracking-widest uppercase text-[10px]">
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* ── Mobile Sidebar Overlay (always mounted, CSS-animated) ── */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      >
        <div
          className="absolute inset-0 bg-black/60"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
        <aside
          className={`absolute left-0 top-0 h-full w-72 bg-surface-elevated border-r border-border-subtle flex flex-col transition-transform duration-300 ease-out z-120 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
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

      {/* ── Main Content Area ── */}
      <main
        ref={mainRef}
        className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden"
      >
        <header className="sticky top-0 z-10 h-16 bg-surface-elevated/90 backdrop-blur-sm border-b border-border-subtle flex items-center justify-between px-6 shrink-0">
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
            {/* ── Notification Bell + Dropdown ── */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className="relative cursor-pointer p-1"
              >
                <Icon
                  icon="mdi:bell-outline"
                  className="w-5 h-5 text-text-muted hover:text-text-primary transition-colors"
                />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand rounded-full text-[10px] font-bold text-surface-primary flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-surface-elevated border border-border-subtle rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-border-subtle">
                    <h4 className="text-text-primary font-bold text-sm">
                      Notifications
                    </h4>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`px-4 py-3 border-b border-border-subtle last:border-b-0 hover:bg-surface-card transition-colors cursor-pointer ${!n.read ? "bg-brand/5" : ""}`}
                      >
                        <p className="text-text-primary text-sm">{n.text}</p>
                        <span className="text-text-muted text-xs">
                          {n.time}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-2 border-t border-border-subtle">
                    <button className="text-brand text-xs font-bold hover:underline cursor-pointer w-full text-center">
                      Mark all as read
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── Profile Avatar + Dropdown ── */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-surface-primary font-bold cursor-pointer"
              >
                A
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-surface-elevated border border-border-subtle rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-border-subtle">
                    <p className="text-text-primary font-bold text-sm">
                      Admin User
                    </p>
                    <p className="text-text-muted text-xs">
                      admin@artistry360.ug
                    </p>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        navigate("/admin");
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-text-secondary hover:bg-surface-card hover:text-text-primary transition-colors cursor-pointer text-sm"
                    >
                      <Icon
                        icon="mdi:view-dashboard-outline"
                        className="w-4 h-4"
                      />
                      Dashboard
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 text-text-secondary hover:bg-surface-card hover:text-text-primary transition-colors cursor-pointer text-sm">
                      <Icon icon="mdi:cog-outline" className="w-4 h-4" />
                      Settings
                    </button>
                  </div>
                  <div className="border-t border-border-subtle py-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-danger hover:bg-danger-muted transition-colors cursor-pointer text-sm"
                    >
                      <Icon icon="mdi:logout" className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="p-4 sm:p-6 md:p-10 flex-1 min-w-0 overflow-x-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
