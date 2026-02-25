import React from "react";
import { NavLink } from "react-router-dom";
import Logo from "../../../assets/Images/Logo.png";

const LoginPage = () => {
  return (
    <div className="w-full min-h-screen bg-black flex flex-col justify-center items-center px-[5%] font-sans py-20 mt-10">
      {/* Auth Card Container */}
      <div className="w-full max-w-md bg-[#111111] border border-gray-800 p-8 md:p-12 shadow-2xl rounded-sm">
        {/* Logo & Header */}
        <div className="flex flex-col items-center mb-10">
          <img src={Logo} alt="The Artistry360" className="h-12 w-auto mb-6" />
          <h2 className="text-white text-3xl font-serif font-bold tracking-wide">
            Welcome Back
          </h2>
          <p className="text-gray-400 text-sm mt-2">
            Sign in to access your dashboard
          </p>
        </div>

        {/* Login Form */}
        <form
          className="flex flex-col gap-6"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex flex-col gap-2">
            <label className="text-gray-300 text-xs font-bold uppercase tracking-widest">
              Email Address
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full bg-black border border-gray-700 text-white px-4 py-3 focus:outline-none focus:border-[#f67d12] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label className="text-gray-300 text-xs font-bold uppercase tracking-widest">
                Password
              </label>
              <NavLink
                to="/forgot-password"
                className="text-[#f67d12] text-xs font-bold hover:text-white transition-colors"
              >
                Forgot?
              </NavLink>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full bg-black border border-gray-700 text-white px-4 py-3 focus:outline-none focus:border-[#f67d12] transition-colors"
            />
          </div>

          <button
            type="button"
            className="w-full bg-[#f67d12] text-black font-bold text-sm tracking-widest py-4 mt-4 uppercase hover:bg-white transition-colors duration-300"
          >
            Sign In
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-8 text-center border-t border-gray-800 pt-8">
          <p className="text-gray-400 text-sm">
            Don't have an account?{" "}
            <NavLink
              to="/signup"
              className="text-white hover:text-[#f67d12] font-bold transition-colors"
            >
              Sign up here
            </NavLink>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
