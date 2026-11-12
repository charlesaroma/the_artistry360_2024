/* Event Actions */
// What a visitor can do about an Event, in the order people look for it: pay (the ticket on sale, else the payment
// link staff added to the event), ask on WhatsApp (one tap opens the chat, nothing to save), use the contact form,
// join the community (when the Studio has set one up). Information-only news and blog posts get none of this.
import { NavLink } from "react-router-dom";
import { CreditCard, ExternalLink, MessageSquare, Users } from "lucide-react";

import TicketCta from "@/components/tickets/TicketCta";
import { useTicketOffer } from "@/components/tickets/useTicketOffer";
import { WhatsApp } from "@/components/ui/BrandIcons";
import Icon from "@/components/ui/Icon";
import { useCommunity } from "@/store/tanstackStore/queries/site";
import { isHttpsUrl } from "@/utils/links";
import { communityLink, eventEnquiry, whatsappLink } from "@/utils/siteContact";

export default function EventActions({ event }) {
  const offer = useTicketOffer(event.ticketEventId);
  const { data: communitySettings } = useCommunity();
  const community = communityLink(communitySettings);
  // A ticket, even one that is sold out or closed, speaks for the event; the payment link is for events with none.
  const payUrl = !offer && event.paymentUrl && isHttpsUrl(event.paymentUrl) ? event.paymentUrl : null;

  return (
    <div className="flex flex-col gap-3 border-t border-border-subtle pt-5">
      <TicketCta ticketEventId={event.ticketEventId} />
      {payUrl && (
        <a href={payUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
          <CreditCard className="h-4 w-4" aria-hidden="true" /> Pay for event <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
        </a>
      )}
      <a href={whatsappLink(eventEnquiry(event))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full">
        <Icon icon={WhatsApp} className="h-4 w-4 text-[#25D366]" /> Chat on WhatsApp
      </a>
      <NavLink to="/contact" className="btn btn-ghost w-full">
        <MessageSquare className="h-4 w-4" aria-hidden="true" /> Enquire about this event
      </NavLink>
      {community && (
        <a href={community.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full">
          <Users className="h-4 w-4" aria-hidden="true" /> {community.label}
        </a>
      )}
    </div>
  );
}
