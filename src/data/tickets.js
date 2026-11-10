/* Tickets Seed */
// Two example tickets for the demo. The Studio posts the real ones
// (Website > Tickets); the live API stores them.
export const ticketEventsSeed = [
  {
    id: "tkt_evt_premiere",
    title: "Kings & Queens: Premiere Night",
    description:
      "Be in the room for the premiere of Kings & Queens. Watch the film on the big screen with the cast and crew, then stay for the Q&A and the red carpet. Regular is open seating; VIP is front rows with a meet-and-greet.",
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=1200&h=800",
    startsAt: "2026-12-12T17:00:00.000Z",
    venue: "Kampala, venue to be announced",
    category: "Film and premiere",
    maxPerOrder: 10,
    status: "On sale",
    createdAt: "2026-11-01T09:00:00.000Z",
    types: [
      { id: "tt_regular", name: "Regular", priceUGX: 30000, seats: 120 },
      { id: "tt_vip", name: "VIP (front rows and meet-and-greet)", priceUGX: 100000, seats: 20 },
    ],
  },
  {
    id: "tkt_evt_showcase",
    title: "Acting Showcase: Class of 2026",
    description: "Our graduating actors perform scenes and monologues in front of casting directors and the public. Entry supports the next class's scholarships.",
    image: "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&q=80&w=1200&h=800",
    startsAt: "2026-12-20T15:00:00.000Z",
    venue: "The Artistry360 studio, Kagwa Road, Kampala",
    category: "Theatre and performance",
    maxPerOrder: 6,
    status: "On sale",
    createdAt: "2026-11-03T09:00:00.000Z",
    types: [{ id: "tt_entry", name: "Entry", priceUGX: 10000, seats: 80 }],
  },
  {
    // Demo of restricted tiers: the two cheaper ones need an access code (try WINNER-DEMO or CLUB-DEMO).
    // Real codes are made in the Studio and handed out by staff; they are never shown on the website.
    id: "tkt_evt_holiday_camp",
    title: "The Holiday Camp Break",
    description:
      "An immersive camp experience for high school film enthusiasts: acting masterclasses, campfire sessions and team building. Attendees also receive continued training for the rest of the holiday at no extra cost. The ticket includes basic meals, round-trip transport and accommodation. Every attendee must have a parent or guardian's consent.",
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=1200&h=800",
    startsAt: "2026-12-06T05:00:00.000Z",
    endsAt: "2026-12-09T11:00:00.000Z",
    venue: "Sese Island",
    organizer: "Film Kings and Queens",
    category: "Workshop and class",
    maxPerOrder: 5,
    terms:
      "1. All attendants must provide written parents' consent before departure. 2. The ticket fee includes basic meals, transport (to and fro) and accommodation. 3. Attendees must follow the camp safety rules and guidelines set by Film Kings and Queens during team activities and masterclasses.",
    status: "On sale",
    createdAt: "2026-11-08T09:00:00.000Z",
    questions: [{ id: "q_consent", label: "Parent / Guardian consent contact number", kind: "text", required: true }],
    types: [
      {
        id: "tt_camp_winners", name: "Kings & Queens School Winners", priceUGX: 150000, seats: 30, restricted: true,
        accessCodes: [{ id: "ac_winner_demo", code: "WINNER-DEMO", label: "Demo winners' school", maxUses: 3 }],
      },
      {
        id: "tt_camp_club", name: "School Club Members", priceUGX: 250000, seats: 50, restricted: true,
        accessCodes: [{ id: "ac_club_demo", code: "CLUB-DEMO", label: "Demo school club", maxUses: 5 }],
      },
      { id: "tt_camp_open", name: "Non Club Members", priceUGX: 300000, seats: 50 },
    ],
  },
];
