import React, { useState } from "react";
import { Icon } from "@iconify/react";

const PremiumVoteModal = ({ isOpen, onClose, talent }) => {
  const [selectedTier, setSelectedTier] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const tiers = [
    { id: 1, votes: 10, price: "$5.00", label: "Supporter" },
    { id: 2, votes: 50, price: "$20.00", label: "Superfan", popular: true },
    { id: 3, votes: 150, price: "$50.00", label: "Executive Producer" },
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-[#0F172A] border border-[#1E293B] rounded-3xl shadow-2xl flex flex-col p-8 overflow-hidden transform transition-all">
        {/* Glow Effects */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-[#f67d12]/20 rounded-full blur-[80px] pointer-events-none"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-[#64748B] hover:text-[#F8FAFC] cursor-pointer transition-colors"
        >
          <Icon icon="mdi:close" className="w-6 h-6" />
        </button>

        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#22C55E]/20 flex items-center justify-center mb-6 border border-[#22C55E]/50 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
              <Icon icon="mdi:check-bold" className="w-8 h-8 text-[#22C55E]" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-white mb-2">
              Payment Successful!
            </h3>
            <p className="text-[#94A3B8] text-sm">
              Votes have been successfully added to {talent?.publicName}'s
              total.
            </p>
          </div>
        ) : (
          <>
            {/* Header section */}
            <div className="flex flex-col mb-8 relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <Icon
                  icon="mdi:lightning-bolt"
                  className="w-6 h-6 text-[#f67d12]"
                />
                <h2 className="text-2xl font-serif font-bold text-[#F8FAFC]">
                  Boost Votes
                </h2>
              </div>
              <p className="text-[#94A3B8] text-sm">
                Purchase premium votes to directly boost{" "}
                <span className="text-white font-bold">
                  {talent?.publicName}
                </span>{" "}
                ({talent?.id}) on the leaderboard.
              </p>
            </div>

            {/* Pricing Tiers (Bento Layout) */}
            <div className="flex flex-col gap-4 mb-8 relative z-10">
              {tiers.map((tier) => (
                <div
                  key={tier.id}
                  onClick={() => setSelectedTier(tier.id)}
                  className={`relative flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${selectedTier === tier.id ? "bg-[#f67d12]/10 border-[#f67d12] shadow-[0_0_15px_rgba(246,125,18,0.15)]" : "bg-[#1E293B]/30 border-[#1E293B] hover:border-[#64748B]"}`}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-6 px-3 py-0.5 bg-linear-to-r from-[#f67d12] to-yellow-500 rounded-full text-black text-[10px] font-bold uppercase tracking-widest">
                      Most Popular
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedTier === tier.id ? "border-[#f67d12]" : "border-[#64748B]"}`}
                    >
                      {selectedTier === tier.id && (
                        <div className="w-2.5 h-2.5 rounded-full bg-[#f67d12]"></div>
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span
                        className={`font-bold ${selectedTier === tier.id ? "text-white" : "text-[#94A3B8]"}`}
                      >
                        {tier.votes} Votes
                      </span>
                      <span className="text-[#64748B] text-xs uppercase tracking-widest">
                        {tier.label}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`font-mono font-bold ${selectedTier === tier.id ? "text-[#f67d12]" : "text-white"}`}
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
              className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm tracking-widest uppercase transition-all duration-300 relative z-10 cursor-pointer ${isProcessing ? "bg-[#1E293B] text-[#64748B] border border-[#1E293B]" : "bg-linear-to-r from-[#f67d12] to-[#ff9e44] hover:to-[#f67d12] text-black shadow-[0_0_20px_rgba(246,125,18,0.3)] hover:-translate-y-0.5"}`}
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
            <p className="text-[#64748B] text-[10px] text-center mt-4 uppercase tracking-widest font-bold">
              Secure Mock Payment Gateway
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default PremiumVoteModal;
