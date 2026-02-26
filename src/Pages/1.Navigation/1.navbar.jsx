// src/components/NavMenu.jsx
import { NavLink, Link } from "react-router-dom";
import Logo from "../../assets/Images/Logo.png";

const MenuItemData = [
  {
    title: "Home",
    path: "/",
  },

  {
    title: "Classes",
    path: "/classes",
  },
  {
    title: "Profiles",
    path: "/profile",
  },
  {
    title: "Gallery",
    path: "/gallery",
  },
  {
    title: "Voting",
    path: "/voting",
  },
  {
    title: "Contact Us",
    path: "/contact",
  },
];

import { useState } from "react";
import { Icon } from "@iconify/react";

const NavMenu = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className="w-full h-[10vh] border-b border-border-subtle bg-surface-primary/70 backdrop-blur-xl fixed z-50 top-0 flex items-center justify-between px-4 lg:px-[5%] transition-all duration-300">
      {/* ─── Logo ─── */}
      <div className="z-50">
        <Link
          to="/"
          className="flex items-center"
          onClick={() => setIsOpen(false)}
        >
          <img
            src={Logo}
            className="w-auto h-[40px] navbar-brand cursor-pointer"
            alt="logo"
          />
        </Link>
      </div>

      {/* ─── Desktop Menu ─── */}
      <div className="h-full hidden lg:block">
        <ul className="w-full h-full flex justify-center items-center space-x-2 text-xs md:text-sm xl:text-base font-bold text-text-secondary uppercase tracking-widest">
          {MenuItemData.map((item, index) => (
            <li key={index}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  isActive
                    ? "text-text-primary border-b-2 border-brand py-4 px-3"
                    : "text-text-secondary border-b-2 border-transparent py-4 px-3 hover:text-text-primary hover:border-brand/50 transition-colors"
                }
                style={{ textDecoration: "none" }}
              >
                {item.title}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      {/* ─── Mobile Hamburger Icon ─── */}
      <div className="lg:hidden flex items-center z-50">
        <button
          onClick={toggleMenu}
          className="text-text-primary focus:outline-none hover:text-brand transition-colors cursor-pointer"
        >
          <Icon
            icon={isOpen ? "mdi:close" : "mdi:menu"}
            width="32"
            height="32"
          />
        </button>
      </div>

      {/* ─── Mobile Menu Overlay ─── */}
      <div
        className={`fixed top-0 left-0 w-full h-screen bg-surface-primary flex flex-col items-center justify-center transform transition-transform duration-300 ease-in-out will-change-transform shadow-2xl ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <ul className="flex flex-col items-center space-y-8 text-xl font-bold uppercase tracking-widest text-text-secondary">
          {MenuItemData.map((item, index) => (
            <li key={index}>
              <NavLink
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? "text-brand"
                    : "text-text-secondary hover:text-text-primary transition-colors"
                }
                style={{ textDecoration: "none" }}
              >
                {item.title}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default NavMenu;
