import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { Link } from "lucide-react";
import { WhatsApp, XBrand } from "@/components/ui/BrandIcons";

const ShareSection = ({ url, name }) => {
  const [copied, setCopied] = useState(false);

  // Fallback to a clean dummy URL if window isn't defined
  const link = url || "https://artistry360.com/voting/camp_001";
  const shareText = `Vote for ${name} on Artistry360!`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const shareWhatsApp = () => {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText + " " + link)}`,
      "_blank",
    );
  };

  const shareTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(link)}`,
      "_blank",
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">
        Share full profile
      </span>
      <div className="flex items-center gap-2">
        {/* Copy Link Input */}
        <div className="flex-1 flex items-center h-10 bg-surface-primary border border-border-default rounded-lg px-3 overflow-hidden group">
          <Icon
            icon={Link}
            className="w-4 h-4 text-text-muted mr-2 shrink-0"
          />
          <input
            type="text"
            readOnly
            value={link}
            className="bg-transparent text-text-secondary text-xs w-full focus:outline-hidden truncate"
          />
          <button
            onClick={copyToClipboard}
            className="ml-2 text-brand text-[10px] font-bold uppercase hover:text-brand-light transition-colors whitespace-nowrap"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>

        {/* Social Buttons */}
        <button
          onClick={shareWhatsApp}
          className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
          aria-label="Share on WhatsApp"
        >
          <Icon icon={WhatsApp} className="w-5 h-5" />
        </button>
        <button
          onClick={shareTwitter}
          className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg bg-surface-primary border border-border-default text-text-secondary hover:text-white hover:border-white/30 transition-colors"
          aria-label="Share on X (Twitter)"
        >
          <Icon icon={XBrand} className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ShareSection;
