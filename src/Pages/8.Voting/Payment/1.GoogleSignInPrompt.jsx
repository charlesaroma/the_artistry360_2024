import React from "react";
import ReactDOM from "react-dom";
import { Icon } from "@iconify/react";

const GoogleSignInPrompt = ({ isOpen, onClose, onSignIn }) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-surface-primary/80 backdrop-blur-md cursor-pointer"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative w-full max-w-sm bg-surface-card border border-border-default rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col z-10 animate-fade-in-up p-8 my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-surface-primary hover:bg-surface-elevated text-text-muted hover:text-white rounded-full transition-colors"
        >
          <Icon icon="mdi:close" className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="flex flex-col items-center text-center mt-4">
          <div className="w-16 h-16 rounded-full bg-brand/10 border border-brand/30 flex items-center justify-center mb-6">
            <Icon
              icon="mdi:account-lock-outline"
              className="w-8 h-8 text-brand"
            />
          </div>

          <h3 className="text-2xl font-extrabold text-white mb-2 tracking-tight">
            Sign In Required
          </h3>
          <p className="text-text-secondary text-sm mb-8 leading-relaxed">
            To cast your 1 free daily vote, please sign in with your Google
            account. This keeps voting fair.
          </p>

          <button
            onClick={onSignIn}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 text-gray-900 border border-gray-200 px-6 py-3.5 rounded-full font-bold text-[13px] tracking-wide transition-all shadow-md hover:shadow-lg"
          >
            <Icon icon="devicon:google" className="w-5 h-5" />
            Sign in with Google
          </button>

          <p className="text-text-muted text-[10px] mt-6 max-w-xs mx-auto text-center">
            By signing in, you agree to our Voting Terms and Privacy Policy.
            Secure authentication provided by Auth0.
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default GoogleSignInPrompt;
