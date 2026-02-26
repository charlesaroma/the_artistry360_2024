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
    <nav className="w-full h-[10vh] bg-opacity-40 bg-black backdrop-blur-md fixed z-50 top-0 flex items-center justify-between px-4 lg:px-[5%]">
      {/** logo */}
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

      {/** Desktop menu items */}
      <div className="h-full hidden lg:block">
        <ul className="w-full h-full flex justify-center items-center space-x-2 text-xs md:text-xs xl:text-base font-bold leading-19.36 text-[#F2F2F2]">
          {MenuItemData.map((item, index) => (
            <li key={index}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  isActive
                    ? "border-b-[#f67d12] text-white border-b-2 cursor-pointer py-4 px-3"
                    : "border-b-2 border-b-transparent text-gray-300 cursor-pointer py-4 px-3 hover:border-b-[#f67d12] hover:text-white"
                }
                style={{ textDecoration: "none" }}
              >
                {item.title}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      {/** Hamburger Icon for Mobile */}
      <div className="lg:hidden flex items-center z-50">
        <button
          onClick={toggleMenu}
          className="text-[#f2f2f2] focus:outline-none hover:text-[#f67d12] transition-colors"
        >
          <Icon
            icon={isOpen ? "mdi:close" : "mdi:menu"}
            width="32"
            height="32"
          />
        </button>
      </div>

      {/** Mobile Menu Overlay */}
      <div
        className={`fixed top-0 left-0 w-full h-screen bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <ul className="flex flex-col items-center space-y-8 text-xl font-bold text-[#F2F2F2]">
          {MenuItemData.map((item, index) => (
            <li key={index}>
              <NavLink
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? "text-[#f67d12]"
                    : "text-gray-300 hover:text-[#f67d12] transition-colors"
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
