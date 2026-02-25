import React from "react";
import { NavLink } from "react-router-dom";
import Logo from "../../../assets/Images/Logo.png";

const SignUp = () => {
  return (
    <div className="w-full min-h-screen bg-black flex flex-col justify-center items-center px-[5%] font-sans py-20 mt-10">
      {/* Auth Card Container */}
      <div className="w-full max-w-xl bg-[#111111] border border-gray-800 p-8 md:p-12 shadow-2xl rounded-sm">
        {/* Logo & Header */}
        <div className="flex flex-col items-center mb-10">
          <img src={Logo} alt="The Artistry360" className="h-12 w-auto mb-6" />
          <h2 className="text-[#f67d12] text-3xl font-serif font-bold tracking-wide">
            Create an Account
          </h2>
          <p className="text-gray-400 text-sm mt-2 text-center">
            Join The Artistry360 network to manage your classes and actor
            profile
          </p>
        </div>

        {/* Sign Up Form */}
        <form
          className="flex flex-col gap-6"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-gray-300 text-xs font-bold uppercase tracking-widest">
                First Name
              </label>
              <input
                type="text"
                placeholder="First name"
                className="w-full bg-black border border-gray-700 text-white px-4 py-3 focus:outline-none focus:border-[#f67d12] transition-colors"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-gray-300 text-xs font-bold uppercase tracking-widest">
                Last Name
              </label>
              <input
                type="text"
                placeholder="Last name"
                className="w-full bg-black border border-gray-700 text-white px-4 py-3 focus:outline-none focus:border-[#f67d12] transition-colors"
              />
            </div>
          </div>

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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-gray-300 text-xs font-bold uppercase tracking-widest">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-black border border-gray-700 text-white px-4 py-3 focus:outline-none focus:border-[#f67d12] transition-colors"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-gray-300 text-xs font-bold uppercase tracking-widest">
                Confirm Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-black border border-gray-700 text-white px-4 py-3 focus:outline-none focus:border-[#f67d12] transition-colors"
              />
            </div>
          </div>

          <button
            type="button"
            className="w-full bg-[#f67d12] text-black font-bold text-sm tracking-widest py-4 mt-6 uppercase hover:bg-white transition-colors duration-300"
          >
            Register Account
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-8 text-center border-t border-gray-800 pt-8">
          <p className="text-gray-400 text-sm">
            Already have an account?{" "}
            <NavLink
              to="/login"
              className="text-white hover:text-[#f67d12] font-bold transition-colors"
            >
              Log in here
            </NavLink>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
