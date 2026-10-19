/* Share Section */
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { Link } from "lucide-react";
import { WhatsApp, XBrand } from "@/components/ui/BrandIcons";

const ShareSection = ({ url, name, title = "Share" }) => {
  const [copied, setCopied] = useState(false);

  // The campaign page's own address, so shares point at the live domain.
  const link = url || window.location.href;
  const shareText = `Vote for ${name} on The Artistry360!`;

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
      "noopener,noreferrer",
    );
  };

  const shareTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(link)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <span className="text-text-muted text-xs font-bold uppercase tracking-widest">
        {title}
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
            type="button"
            className="ml-2 cursor-pointer text-brand text-xs font-bold uppercase hover:text-brand-light transition-colors whitespace-nowrap"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>

        {/* Social Buttons */}
        <button
          type="button"
          onClick={shareWhatsApp}
          className="cursor-pointer w-10 h-10 shrink-0 flex items-center justify-center rounded-lg bg-whatsapp/10 border border-whatsapp/30 text-whatsapp hover:bg-whatsapp/20 transition-colors"
          aria-label="Share on WhatsApp"
        >
          <Icon icon={WhatsApp} className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={shareTwitter}
          className="cursor-pointer w-10 h-10 shrink-0 flex items-center justify-center rounded-lg bg-surface-primary border border-border-default text-text-secondary hover:text-white hover:border-white/30 transition-colors"
          aria-label="Share on X (Twitter)"
        >
          <Icon icon={XBrand} className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ShareSection;
