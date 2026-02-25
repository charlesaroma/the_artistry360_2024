import React from "react";
import { NavLink } from "react-router-dom";
import Logo from "../../../assets/Images/Logo.png";

const ForgotPassword = () => {
  return (
    <div className="w-full min-h-screen bg-black flex flex-col justify-center items-center px-[5%] font-sans py-20 mt-10">
      {/* Auth Card Container */}
      <div className="w-full max-w-md bg-[#111111] border border-gray-800 p-8 md:p-12 shadow-2xl rounded-sm">
        {/* Logo & Header */}
        <div className="flex flex-col items-center mb-10 text-center">
          <img src={Logo} alt="The Artistry360" className="h-12 w-auto mb-6" />
          <h2 className="text-white text-3xl font-serif font-bold tracking-wide mb-2">
            Reset Password
          </h2>
          <p className="text-gray-400 text-sm">
            Enter your email address and we'll send you a link to reset your
            password.
          </p>
        </div>

        {/* Reset Form */}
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
              placeholder="e.g. name@example.com"
              className="w-full bg-black border border-gray-700 text-white px-4 py-3 focus:outline-none focus:border-[#f67d12] transition-colors"
            />
          </div>

          <button
            type="button"
            className="w-full bg-[#f67d12] text-black font-bold text-sm tracking-widest py-4 mt-2 uppercase hover:bg-white transition-colors duration-300"
          >
            Send Reset Link
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-8 text-center border-t border-gray-800 pt-8">
          <NavLink
            to="/login"
            className="text-gray-400 hover:text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
          >
            <span>←</span> Back to Login
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
