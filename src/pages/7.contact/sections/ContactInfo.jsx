/* Contact Info */
import Icon from "@/components/ui/Icon";
import { MapPin, PhoneCall, Send } from "lucide-react";
import { Facebook, Instagram, WhatsApp, XBrand, YouTube } from "@/components/ui/BrandIcons";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/utils/siteContact";

const ContactInfo = () => {
  const infoCards = [
    {
      icon: MapPin,
      title: "Our Location",
      desc: "The Artistry360, Kagwa Road.",
    },
    {
      icon: PhoneCall,
      title: "Call Us",
      desc: "+256 702 404 098",
    },
    {
      icon: Send,
      title: "Email Us",
      desc: "eliteshootersug@gmail.com",
    },
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Compact Info Cards */}
      {infoCards.map((card, idx) => (
        <div
          key={idx}
          className="flex items-center gap-4 p-4 bg-surface-card/60 backdrop-blur-sm border border-border-default rounded-xl hover:border-brand/40 hover:bg-surface-card transition-all duration-200 group cursor-pointer"
        >
          {/* Icon */}
          <div className="w-10 h-10 shrink-0 rounded-lg bg-brand/10 border border-brand/20 flex items-center justify-center group-hover:bg-brand group-hover:border-brand transition-colors duration-300">
            <Icon
              icon={card.icon}
              className="w-5 h-5 text-brand group-hover:text-surface-primary transition-colors duration-300"
            />
          </div>

          <div className="flex flex-col">
            <h4 className="font-bold text-sm text-text-primary tracking-wide">
              {card.title}
            </h4>
            <p className="text-text-secondary text-xs leading-relaxed group-hover:text-text-primary transition-colors duration-200">
              {card.desc}
            </p>
          </div>
        </div>
      ))}

      {/* WhatsApp: one tap opens the chat, nothing to save. */}
      <a
        href={whatsappLink("Hello The Artistry360, I have a question.")}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 rounded-xl border border-[#25D366]/30 bg-[#25D366]/10 p-4 transition-colors duration-300 hover:border-[#25D366]/60 hover:bg-[#25D366]/15"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#25D366]/15">
          <Icon icon={WhatsApp} className="h-5 w-5 text-[#25D366]" />
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-bold tracking-wide text-text-primary">Chat on WhatsApp</span>
          <span className="text-xs leading-relaxed text-text-secondary">{WHATSAPP_DISPLAY}: we reply in the chat</span>
        </span>
      </a>

      {/* Social Links */}
      <div className="flex items-center gap-3 mt-2 px-1">
        {[
          { icon: Instagram, label: "Instagram" },
          { icon: XBrand, label: "Twitter" },
          { icon: YouTube, label: "YouTube" },
          { icon: Facebook, label: "Facebook" },
        ].map((social) => (
          <button
            key={social.label}
            className="w-9 h-9 rounded-lg bg-surface-card border border-border-default flex items-center justify-center text-text-muted hover:text-brand hover:border-brand/40 transition-all duration-200 cursor-pointer"
            aria-label={social.label}
          >
            <Icon icon={social.icon} className="w-4 h-4" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ContactInfo;
