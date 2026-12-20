# 07 — Public Site

**Rule:** folders follow the navbar (`1.home` … `7.contact`), then `9.tickets` (in the navbar, between Voting and Contact) and the pages outside the nav (`8.legal`). The public site has no login: the only sign-in is Google, inside voting, to claim a free vote or boost. Page files are thin; sections do the work.

| Folder | Route(s) | Data | Notes |
|---|---|---|---|
| `1.home` | `/` | `useTicketedEvents` (`components/tickets/useEventTickets.js`: `useEvents` plus each event's ticket, from the server link or, until it exists, the ticket with the same title on the event's day) | Hero video with TypingText; talent carousel; welcome; News & Events cards (`EventCard`: the card opens the event, a separate **Get tickets** button opens its ticket). An event's page (`EventActions`) offers, in order: **Pay for event** (its ticket on sale, else its `paymentUrl`), **Chat on WhatsApp** (`utils/siteContact.js`: `wa.me` link with the event pre-filled, the number is set there), **Enquire**, and **Join the community** (the Studio's Stream site community links, read with `useCommunity`; hidden while off). **Share** (`components/ui/ShareButton.jsx`) is on both the event and the ticket page; the footer and Contact page carry the WhatsApp link too |
| `2.about` | `/about` | none (hand-written copy) | Hero, Vision and Mission, What we do, Founder (hard-coded, own photo in `src/assets/images/alexon-audax.jpg`), closing CTA. **Content pending (MOU 8.1):** team, partners |
| `3.classes` | `/classes` | `useClasses`, `useUpcomingClasses` | Tiers, curriculum, **live-class timetable** (from Studio › Website › Live Classes), carousel, class-year photos. Enrolment enquiry form still to build (MOU 3A) |
| `4.profiles` | `/profile?page=N`, `/profile/:id`, `/profile/book` | `useProfiles(page)`, `useProfile`, `useMonologues`, `useRequestBooking` | Numbered pages (20 per page, page in the URL). Cards open the profile; the + button adds to a shortlist (`store/context/shortlist.js`, localStorage, max 12, IDs only). `/profile/book`: one request for the whole shortlist, no login; name + email or phone, consent, honeypot. Profile page: the left column is a strip of the profile photo and the talent's extra photos (`Talent.photos`), all in colour, scrolling beside the header photo on a computer and swiping sideways on a phone; any photo opens full screen (the gallery's lightbox). With no extra photos it stays the profile photo twice (colour, then black and white) (`sections/PhotoStrip.jsx`). A **Share profile** button opens the phone's share sheet, or copies the link on a computer (`ShareButton`); the shared link previews with the talent's photo and ID, never the name. It also shows Monologues (YouTube via a click-to-load no-cookie player, or uploads). Unknown id redirects to `/profile` |
| `5.gallery` | `/gallery` | `useGallery` | Alumni carousel, filterable talent grid. A photo opens the lightbox (`sections/GalleryLightbox.jsx`): previous / next, arrow keys, swipe, film strip of the filtered set, "3 / 18", Esc; focus returns to the photo |
| `6.voting` | `/voting`, `/voting/ongoing`, `/voting/finished`, `/voting/how-to-vote`, `/voting/:campaignId`, `/organizer/signup` | `useCampaigns`, `useCampaign` | See `10-voting.md` |
| `7.contact` | `/contact` | `contactApi.sendMessage` | react-hook-form + zod; honest "queued" confirmation |
| `9.tickets` | `/tickets`, `/tickets/:id`, `/payment/return/tickets/:id` | `useTicketEvents`, `useTicketEvent`, `useBuyTickets` (mock now; `docs/20`) | Tickets the Studio posts (image, what it is for, types and prices, seats). Guest checkout through the PesaPal window (`PesapalStep`); after paying, each ticket shows with a QR code. Footer and navbar link |
| `8.legal` | `/voting-terms`, `/user-agreement` | static | Privacy Policy page still to add (MOU 3A) |

## SEO

Every public page has its own title, description, share card and structured data; campaigns, profiles and articles build theirs from their data. See `18-seo.md`.

## Still to build from the MOU (3A)

- Productions page (films), separate from the gallery.
- Public events and news list and detail pages. Today they appear only on the home page.
- Enrolment enquiry form on Classes.
- Contact page map and WhatsApp link.
- Privacy Policy page.

## Known a11y gaps

`/profile/:id` and `/gallery` render no `<h1>`. Fix these when their content is revised.
