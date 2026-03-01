// ─── Shared Voting Campaign Data ───
// Single source of truth used by VotingEventsList + VotingCampaignDetail

export const allCampaigns = [
  {
    id: "camp_001",
    title: "Rising Star: Monologue Challenge",
    description: "Vote for the most captivating dramatic monologue performance of the Spring cohort.",
    startDate: "2026-02-15",
    endDate: "2026-03-15",
    image: "https://images.unsplash.com/photo-1514307136720-3945bd32252a?auto=format&fit=crop&q=80&w=800",
    category: "Acting",
    organizer: "Artistry360",
    organizerBadge: "official",
    featured: true,
    status: "ongoing",
    totalVotes: 42350,
    participants: 12,
    votePriceUGX: 500,
    vipPriceUGX: 20000,
  },
  {
    id: "camp_002",
    title: "Miss Tourism Uganda 2026",
    description: "The official public voting round for the 2026 Miss Tourism Uganda pageant. Support your favorite regional queen.",
    startDate: "2026-03-01",
    endDate: "2026-04-01",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800",
    category: "Beauty",
    organizer: "MTU Official",
    organizerBadge: "verified",
    status: "ongoing",
    totalVotes: 128900,
    participants: 24,
    votePriceUGX: 1000,
    vipPriceUGX: 50000,
  },
  {
    id: "camp_003",
    slug: "best-ensemble-2026",
    title: "Best Ensemble Performance",
    organizer: "The Artistry360",
    organizerBadge: "official",
    category: "Theater",
    description:
      "Vote for the group that delivered the strongest chemistry and stage presence this quarter.",
    endDate: "2026-04-20",
    participants: 6,
    totalVotes: 5200,
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800",
    featured: false,
  },
  {
    id: "camp_004",
    title: "Kings & Queens: Film in High School",
    description: "A groundbreaking initiative to introduce film production into high schools. Vote for the best student-led short film.",
    startDate: "2026-04-01",
    endDate: "2026-05-10",
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=800",
    category: "Film",
    organizer: "Artistry360",
    organizerBadge: "official",
    status: "ongoing",
    totalVotes: 8200,
    participants: 15,
    votePriceUGX: 500,
    vipPriceUGX: 15000,
  },
  {
    id: "camp_005",
    title: "National Dance Battle 2026",
    description: "The ultimate street dance competition. Who will take the crown?",
    startDate: "2026-05-01",
    endDate: "2026-06-15",
    image: "https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&q=80&w=800",
    category: "Dance",
    organizer: "Dance UG",
    organizerBadge: "verified",
    featured: false,
    status: "ongoing",
    totalVotes: 15400,
    participants: 16,
    votePriceUGX: 500,
    vipPriceUGX: 10000,
  },
  // ─── Finished Campaigns Data ───
  {
    id: "camp_006",
    title: "Commercial Face of 2025",
    description: "Last year's search for the ultimate brand ambassador.",
    startDate: "2025-11-01",
    endDate: "2025-12-15",
    winner: "Sarah Nambooze",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800",
    category: "Beauty",
    organizer: "Artistry360",
    organizerBadge: "official",
    status: "finished",
    totalVotes: 215000,
    participants: 50,
  },
  {
    id: "camp_007",
    title: "Voice of the City",
    description: "Urban vocal competition discovering new recording talents.",
    startDate: "2025-08-01",
    endDate: "2025-09-30",
    winner: "David 'Echo' K.",
    image: "https://images.unsplash.com/photo-1516280440502-a7f4741cce5e?auto=format&fit=crop&q=80&w=800",
    category: "Music",
    organizer: "City Vibe Records",
    organizerBadge: "verified",
    status: "finished",
    totalVotes: 89000,
    participants: 20,
  }
];

export const pastCampaigns = [
  {
    id: "camp_prev_01",
    title: "Winter Showcase Leads",
    winner: "Alexon M.",
    totalVotes: 22400,
    organizer: "The Artistry360",
  },
  {
    id: "camp_prev_02",
    title: "Voice Acting Standout",
    winner: "Grace K.",
    totalVotes: 11800,
    organizer: "Uganda Radio Corp",
  }
];

// ─── Organizer Badge Config ───
export const BADGE_CONFIG = {
  official: {
    label: "Official",
    icon: "mdi:shield-star",
    color: "text-brand border-brand/40 bg-brand/10",
  },
  verified: {
    label: "Verified",
    icon: "mdi:check-decagram",
    color: "text-blue-400 border-blue-400/40 bg-blue-400/10",
  },
};

// ─── Category Filters ───
export const CATEGORIES = ["All", "Acting", "Beauty", "Theater", "Film", "Music"];

// ─── Helpers ───
export const daysLeft = (dateStr) => {
  const diff = new Date(dateStr) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

export const getTimeLeft = (dateStr) => {
  const diff = new Date(dateStr) - new Date();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return `${days}d : ${hours}h : ${mins}m`;
};
