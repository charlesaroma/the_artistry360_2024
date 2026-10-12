// ─── Voting Contestants (seed) ───
// Independent of the talent roster: voting is transparent, so full names
// and real photos are public. The Studio adds contestants per campaign.

const votingParticipants = {
  // ─── Camp 001: Rising Star Monologue ───
  camp_001: [
    {
      id: "vp_001_01",
      fullName: "Aisha Nakamura",
      number: 1,
      photo:
        "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Spring cohort standout with a gift for Shakespearean drama.",
      votes: 14200,
      trend: "up",
    },
    {
      id: "vp_001_02",
      fullName: "Brenda Ochieng",
      number: 2,
      photo:
        "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Known for emotional depth and a screen presence that commands attention.",
      votes: 11850,
      trend: "same",
    },
    {
      id: "vp_001_03",
      fullName: "Clara Mutesi",
      number: 3,
      photo:
        "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Versatile performer with a background in classical training.",
      votes: 9300,
      trend: "up",
    },
    {
      id: "vp_001_04",
      fullName: "Diana Atim",
      number: 4,
      photo:
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Brings raw authenticity to every role she performs.",
      votes: 7600,
      trend: "down",
    },
    {
      id: "vp_001_05",
      fullName: "Edwin Onyango",
      number: 5,
      photo:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Male lead with a commanding voice and magnetic screen presence.",
      votes: 5900,
      trend: "same",
    },
    {
      id: "vp_001_06",
      fullName: "Faith Nakato",
      number: 6,
      photo:
        "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Dynamic performer specializing in contemporary monologues.",
      votes: 4100,
      trend: "down",
    },
  ],

  // ─── Camp 002: Miss Tourism Uganda ───
  camp_002: [
    {
      id: "vp_002_01",
      fullName: "Grace Kyomugisha",
      number: 1,
      photo:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Passionate ambassador for Uganda's natural heritage and culture.",
      votes: 5200,
      trend: "up",
    },
    {
      id: "vp_002_02",
      fullName: "Harriet Nakabuye",
      number: 2,
      photo:
        "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Environmental advocate and community leader from Jinja.",
      votes: 4100,
      trend: "up",
    },
    {
      id: "vp_002_03",
      fullName: "Irene Nassimbwa",
      number: 3,
      photo:
        "https://images.unsplash.com/photo-1521146764736-56c929d59c83?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Tourism and hospitality professional with a flair for storytelling.",
      votes: 3450,
      trend: "down",
    },
    {
      id: "vp_002_04",
      fullName: "Josephine Aol",
      number: 4,
      photo:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Cultural performer and peace advocate from Northern Uganda.",
      votes: 2890,
      trend: "same",
    },
  ],

  // ─── Camp 003: Best Ensemble Performance ───
  camp_003: [
    {
      id: "vp_003_01",
      fullName: "The Phoenix Collective",
      number: 1,
      photo:
        "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "A five-member ensemble known for their electric on-screen chemistry.",
      votes: 3100,
      trend: "up",
    },
    {
      id: "vp_003_02",
      fullName: "Spotlight Squad",
      number: 2,
      photo:
        "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Rising group whose coordinated performances leave audiences speechless.",
      votes: 2450,
      trend: "same",
    },
    {
      id: "vp_003_03",
      fullName: "Frame Architects",
      number: 3,
      photo:
        "https://images.unsplash.com/photo-1541823709867-1b206113eafd?auto=format&fit=crop&q=80&w=400&h=500",
      bio: "Experimental film collective blending physical performance with spoken word.",
      votes: 1800,
      trend: "down",
    },
  ],

  // ─── Camp 004: Kings & Queens Film in High School ───
  camp_004: [
    {
      id: "vp_004_01",
      fullName: "Destiny Namukasa",
      number: 1,
      photo:
        "https://images.unsplash.com/photo-1479936343636-73cdc5aae0c3?auto=format&fit=crop&q=80&w=400&h=500",
      bio: 'Director & lead of "Echoes of Home" — an award-worthy debut.',
      votes: 1500,
      trend: "up",
    },
    {
      id: "vp_004_02",
      fullName: "Kevin Mugisha",
      number: 2,
      photo:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400&h=500",
      bio: 'Produced "The Last Bell" — a powerful commentary on education.',
      votes: 1200,
      trend: "same",
    },
    {
      id: "vp_004_03",
      fullName: "Lydia Nakawuki",
      number: 3,
      photo:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400&h=500",
      bio: 'Created short film "Roots" — an emotional story of identity.',
      votes: 980,
      trend: "up",
    },
    {
      id: "vp_004_04",
      fullName: "Moses Tusiime",
      number: 4,
      photo:
        "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=400&h=500",
      bio: 'Documentary filmmaker behind "Invisible Heroes" on frontline workers.',
      votes: 720,
      trend: "down",
    },
  ],
};

// One list, each contestant tagged with its campaign: the shape the Studio
// edits (services/voting/votingStore.ts). `votes` are the counts carried over
// from before per-vote tracking; new votes are added on top.
export const contestantsSeed = Object.entries(votingParticipants).flatMap(([campaignId, list]) =>
  list.map((c) => ({ id: c.id, campaignId, fullName: c.fullName, number: c.number, photo: c.photo, bio: c.bio, votes: c.votes })),
);
