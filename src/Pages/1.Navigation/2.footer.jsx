import { NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";

const Footer = () => {
  return (
    <footer className="w-full bg-black bg-opacity-40 backdrop-blur-md text-[#F2F2F2] py-12 px-[5%] border-t border-[#f67d12]/20">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
        {/* About Section */}
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold text-[#f67d12]">The Artistry360</h2>
          <p className="text-sm text-gray-400 max-w-sm mx-auto md:mx-0">
            A premier acting academy dedicated to transforming aspiring talents
            into consummate professionals through world-class training and
            mentorship.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-semibold">Quick Links</h3>
          <ul className="flex flex-col gap-2 text-sm text-gray-400">
            <li>
              <NavLink
                to="/"
                className="hover:text-[#f67d12] transition-colors"
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/classes"
                className="hover:text-[#f67d12] transition-colors"
              >
                Classes
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/gallery"
                className="hover:text-[#f67d12] transition-colors"
              >
                Gallery
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/contact"
                className="hover:text-[#f67d12] transition-colors"
              >
                Contact Us
              </NavLink>
            </li>
          </ul>
        </div>

        {/* Social Media */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-semibold">Connect With Us</h3>
          <div className="flex gap-4 justify-center md:justify-start">
            <a
              href="https://www.tiktok.com/@theartistry360?_t=8jY28YJmEcg&_r=1"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-gray-800 rounded-full hover:bg-[#f67d12] hover:text-white transition-all duration-300"
            >
              <Icon icon="ic:baseline-tiktok" className="w-6 h-6" />
            </a>
            <a
              href="https://www.instagram.com/theartistry360/?igsh=NnRmMXRkNWo3cXZs"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-gray-800 rounded-full hover:bg-[#f67d12] hover:text-white transition-all duration-300"
            >
              <Icon icon="mdi:instagram" className="w-6 h-6" />
            </a>
            <a
              href="https://www.youtube.com/@theartistry360/videos"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-gray-800 rounded-full hover:bg-[#f67d12] hover:text-white transition-all duration-300"
            >
              <Icon icon="mdi:youtube" className="w-6 h-6" />
            </a>
          </div>
        </div>
      </div>

      {/* Copyright Line */}
      <div className="container mx-auto mt-12 pt-8 border-t border-gray-800 text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} The Artistry360. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
