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
];
