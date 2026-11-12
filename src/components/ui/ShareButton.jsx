/* Share Button */
// Shares a page: the phone's own share sheet (WhatsApp, Instagram, Messages …) where there is one, else the link
// is copied and the label says so. `path` is the page's clean address (/events/:id, /tickets/:id), so what is
// shared never carries a ?edit=, a payment reference or anything else from the address bar.
import { useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";

import Icon from "@/components/ui/Icon";
import { cn } from "@/utils/cn";

export default function ShareButton({ title, text, path, label = "Share", className }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  const share = async () => {
    const url = `${window.location.origin}${path}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Cancelled, or copying was refused: nothing to do.
    }
  };

  return (
    <button type="button" onClick={share} title={`Share: ${title}`} className={cn("btn btn-ghost btn-sm", className)}>
      <Icon icon={copied ? Check : Share2} className="h-3.5 w-3.5" />
      <span aria-live="polite">{copied ? "Link copied" : label}</span>
    </button>
  );
}
