import { useState } from "react";
import ReactDOM from "react-dom";
import Icon from "@/components/ui/Icon";
import { CreditCard, Lock, Smartphone, SmartphoneNfc, X } from "lucide-react";

const BoostPaymentModal = ({ isOpen, onClose, participant, campaign }) => {
  const [currency, setCurrency] = useState("UGX");
  const [voteCount, setVoteCount] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("momo"); // momo, airtel, card
  const [phoneOrCard, setPhoneOrCard] = useState("");

  if (!isOpen || !participant || !campaign) return null;

  // Base pricing
  const baseRateUGX = campaign.votePriceUGX || 600;

  // Exchange rates mockup
  const rateMap = {
    UGX: { factor: 1, symbol: "UGX" },
    USD: { factor: 0.00027, symbol: "$" },
    KES: { factor: 0.035, symbol: "KES" },
  };

  const currentRate = baseRateUGX * rateMap[currency].factor;
  const totalAmount = voteCount * currentRate;

  const handleVoteChange = (e) => {
    const val = parseInt(e.target.value) || 0;
    if (val >= 1) setVoteCount(val);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    // In real implementation: call PesaPal API
    alert(
      `Processing PesaPal payment of ${totalAmount.toLocaleString()} ${currency} for ${voteCount} votes...`,
    );
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div
        className="fixed inset-0 bg-surface-primary/80 backdrop-blur-md cursor-pointer"
        onClick={onClose}
      ></div>

      <div className="relative w-full max-w-md bg-surface-card border border-border-default rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col z-10 animate-fade-in-up my-auto">
        {/* Header */}
        <div className="bg-surface-elevated/40 p-6 border-b border-border-default/50 relative">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center bg-surface-primary hover:bg-brand/20 text-text-muted hover:text-brand rounded-full transition-colors z-20"
          >
            <Icon icon={X} className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-4">
            <img
              src={participant.photo}
              alt={participant.fullName}
              className="w-14 h-14 rounded-full object-cover border-2 border-brand/50"
            />
            <div>
              <p className="text-text-muted text-[10px] uppercase font-bold tracking-widest">
                Boosting Votes for
              </p>
              <h3 className="text-lg font-extrabold text-white">
                {participant.fullName}
              </h3>
            </div>
          </div>
        </div>

        {/* Body Form */}
        <form
          onSubmit={handlePaymentSubmit}
          className="p-6 flex flex-col gap-6 max-h-[70vh] overflow-y-auto custom-scrollbar"
        >
          {/* Purchase Config */}
          <div className="flex flex-col gap-4 bg-surface-primary/30 p-4 rounded-xl border border-border-default/50">
            {/* Currency Selector */}
            <div className="flex items-center justify-between">
              <label className="text-text-secondary text-xs font-bold uppercase tracking-widest">
                Currency
              </label>
              <div className="flex bg-surface-elevated rounded-lg p-1 border border-border-default">
                {["UGX", "USD", "KES"].map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`px-3 py-1 rounded text-[10px] font-bold tracking-wider transition-colors ${
                      currency === cur
                        ? "bg-brand text-surface-primary"
                        : "text-text-muted hover:text-white"
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>

            {/* Vote Quantity */}
            <div className="flex flex-col gap-2">
              <label className="text-text-secondary text-xs font-bold uppercase tracking-widest">
                Number of Votes
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  value={voteCount}
                  onChange={handleVoteChange}
                  className="w-full bg-surface-elevated border border-border-default px-4 py-3 rounded-xl text-white font-mono font-bold text-lg focus:outline-hidden focus:border-brand/50 transition-colors"
                />
                <div className="absolute inset-y-0 right-4 flex items-center text-text-muted font-bold text-sm pointer-events-none">
                  Votes
                </div>
              </div>
            </div>

            {/* Total Auto-calc */}
            <div className="flex items-center justify-between mt-2 pt-4 border-t border-border-default/30">
              <span className="text-text-secondary text-sm font-bold">
                Total Amount:
              </span>
              <span className="text-brand font-bold text-2xl font-mono">
                {rateMap[currency].symbol}{" "}
                {currency === "UGX"
                  ? totalAmount.toLocaleString()
                  : totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Payment Methods Tabs */}
          <div className="flex flex-col gap-3">
            <label className="text-text-secondary text-xs font-bold uppercase tracking-widest">
              Payment Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("momo")}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition-all ${
                  paymentMethod === "momo"
                    ? "border-[#FFCC00] bg-[#FFCC00]/10 text-[#FFCC00]"
                    : "border-border-default bg-surface-elevated/50 text-text-muted hover:border-[#FFCC00]/50"
                }`}
              >
                <Icon icon={SmartphoneNfc} className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">
                  MTN MoMo
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("airtel")}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition-all ${
                  paymentMethod === "airtel"
                    ? "border-[#FF0000] bg-[#FF0000]/10 text-[#FF0000]"
                    : "border-border-default bg-surface-elevated/50 text-text-muted hover:border-[#FF0000]/50"
                }`}
              >
                <Icon icon={Smartphone} className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">
                  Airtel
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition-all ${
                  paymentMethod === "card"
                    ? "border-brand bg-brand/10 text-brand"
                    : "border-border-default bg-surface-elevated/50 text-text-muted hover:border-brand/50"
                }`}
              >
                <Icon icon={CreditCard} className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">
                  Card
                </span>
              </button>
            </div>

            {/* Input for selected method */}
            <div className="mt-2">
              <input
                type={paymentMethod === "card" ? "text" : "tel"}
                placeholder={
                  paymentMethod === "card"
                    ? "Card Number"
                    : "Mobile Number (e.g. 077...)"
                }
                value={phoneOrCard}
                onChange={(e) => setPhoneOrCard(e.target.value)}
                className="w-full bg-surface-elevated border border-border-default px-4 py-3 rounded-xl text-white text-sm focus:outline-hidden focus:border-brand/50 transition-colors"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 mt-4">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-brand/90 hover:bg-brand text-surface-primary py-4 rounded-xl font-extrabold text-sm uppercase tracking-widest shadow-[0_8px_20px_rgba(246,125,18,0.3)] transition-all"
            >
              <Icon icon={Lock} className="w-4 h-4" />
              Pay {rateMap[currency].symbol}{" "}
              {currency === "UGX"
                ? totalAmount.toLocaleString()
                : totalAmount.toFixed(2)}
            </button>
            <div className="flex justify-center items-center gap-2 opacity-60">
              <span className="text-text-muted text-[10px] uppercase font-bold tracking-widest">
                Secured by
              </span>
              <div className="px-2 py-0.5 border border-white/20 rounded-md text-white text-[10px] font-black italic tracking-tighter bg-blue-600/20">
                Pesapal
              </div>
            </div>
            <p className="text-center text-text-muted text-[9px] mt-1">
              Admin note: 40% platform commission applies to all transactions.
            </p>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default BoostPaymentModal;
