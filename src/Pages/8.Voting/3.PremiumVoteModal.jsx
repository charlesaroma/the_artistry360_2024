import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";

const PremiumVoteModal = ({ isOpen, onClose, talent }) => {
  const [selectedTier, setSelectedTier] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const tiers = [
    { id: 1, votes: 10, price: "UGX 5,000", label: "Supporter" },
    { id: 2, votes: 50, price: "UGX 20,000", label: "Superfan", popular: true },
    { id: 3, votes: 150, price: "UGX 50,000", label: "Executive Producer" },
  ];

  const handleCheckout = () => {
    setIsProcessing(true);
    // Simulate API network request
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      // Auto close after success
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 3000);
    }, 1500);
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-surface-primary/90 backdrop-blur-md"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-surface-card border border-border-default rounded-3xl shadow-2xl flex flex-col p-8 overflow-hidden transform transition-all animate-in fade-in zoom-in duration-300">
        {/* Glow Effects */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-brand/20 rounded-full blur-[80px] pointer-events-none"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-text-muted hover:text-brand cursor-pointer transition-colors z-20"
        >
          <Icon icon="mdi:close" className="w-6 h-6" />
        </button>

        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mb-6 border border-success/30 shadow-[0_0_30px_rgba(74,222,128,0.2)]">
              <Icon icon="mdi:check-bold" className="w-8 h-8 text-success" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-text-primary mb-2 italic">
              Payment Successful!
            </h3>
            <p className="text-text-secondary text-sm">
              Votes have been successfully added to{" "}
              <span className="text-brand font-bold">{talent?.publicName}</span>
              's total.
            </p>
          </div>
        ) : (
          <>
            {/* Header section */}
            <div className="flex flex-col mb-8 relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <Icon
                  icon="mdi:lightning-bolt"
                  className="w-6 h-6 text-brand"
                />
                <h2 className="text-2xl font-serif font-bold text-text-primary italic">
                  Boost Votes
                </h2>
              </div>
              <p className="text-text-secondary text-sm">
                Purchase premium votes to directly boost{" "}
                <span className="text-brand font-bold">
                  {talent?.publicName || "this talent"}
                </span>{" "}
                <span className="text-text-muted">
                  ({talent?.talentId || talent?.id})
                </span>{" "}
                on the leaderboard.
              </p>
            </div>

            {/* Pricing Tiers (Bento Layout) */}
            <div className="flex flex-col gap-4 mb-8 relative z-10 font-sans">
              {tiers.map((tier) => (
                <div
                  key={tier.id}
                  onClick={() => setSelectedTier(tier.id)}
                  className={`relative flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${
                    selectedTier === tier.id
                      ? "bg-brand/10 border-brand shadow-[0_0_15px_rgba(246,125,18,0.1)]"
                      : "bg-surface-primary/50 border-border-default hover:border-text-muted"
                  }`}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-6 px-3 py-0.5 bg-linear-to-r from-brand to-brand-light rounded-full text-surface-primary text-[10px] font-bold uppercase tracking-widest shadow-lg">
                      Most Popular
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        selectedTier === tier.id
                          ? "border-brand"
                          : "border-border-subtle"
                      }`}
                    >
                      {selectedTier === tier.id && (
                        <div className="w-2.5 h-2.5 rounded-full bg-brand"></div>
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span
                        className={`font-bold text-sm ${
                          selectedTier === tier.id
                            ? "text-text-primary"
                            : "text-text-secondary"
                        }`}
                      >
                        {tier.votes} Votes
                      </span>
                      <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">
                        {tier.label}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`font-mono font-bold text-sm ${
                      selectedTier === tier.id
                        ? "text-brand"
                        : "text-text-primary"
                    }`}
                  >
                    {tier.price}
                  </span>
                </div>
              ))}
            </div>

            {/* Simulated Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={isProcessing}
              className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm tracking-widest uppercase transition-all duration-300 relative z-10 cursor-pointer ${
                isProcessing
                  ? "bg-surface-secondary text-text-muted border border-border-default"
                  : "bg-linear-to-r from-brand to-brand-light hover:brightness-110 text-surface-primary shadow-[0_4px_20px_rgba(246,125,18,0.3)] hover:-translate-y-0.5"
              }`}
            >
              {isProcessing ? (
                <>
                  <Icon icon="mdi:loading" className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>Checkout Privately</span>
                  <Icon icon="mdi:lock-outline" className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-text-muted text-[10px] text-center mt-4 uppercase tracking-widest font-bold opacity-60">
              Secure Mock Payment Gateway
            </p>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default PremiumVoteModal;
