// ─── Voting Contestants (seed) ───
// Independent of the talent roster: voting is transparent, so full names
// and real photos are public. The Studio adds contestants per campaign.
// One line per contestant: [photo, full name, bio, votes]. Votes are the
// counts carried over from before per-vote tracking; new votes add on top.
// Ended campaigns hold their whole result here (no separate imported total),
// so each winner tops their own board.

const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=400&h=500`;

const votingParticipants = {
  // ─── Live ───
  camp_001: [
    ["1531746020798-e6953c6e8e04", "Aisha Nakamura", "Spring cohort standout with a gift for Shakespearean drama.", 14200],
    ["1529626455594-4ff0802cfb7e", "Brenda Ochieng", "Known for emotional depth and a screen presence that commands attention.", 11850],
    ["1488426862026-3ee34a7d66df", "Clara Mutesi", "Versatile performer with a background in classical training.", 9300],
    ["1524504388940-b1c1722653e1", "Diana Atim", "Brings raw authenticity to every role she performs.", 7600],
    ["1506794778202-cad84cf45f1d", "Edwin Onyango", "Male lead with a commanding voice and magnetic screen presence.", 5900],
    ["1567532939604-b6b5b0db2604", "Faith Nakato", "Dynamic performer specialising in contemporary monologues.", 4100],
    ["1544005313-94ddf0286df2", "Gloria Nansubuga", "Turns quiet, still moments into the loudest part of a scene.", 3650],
    ["1522529599102-193c0d76b5b6", "Henry Kato", "Former debate champion who found his voice on stage.", 3200],
    ["1611432579699-484f7990b127", "Immaculate Akello", "Writes and performs her own pieces in English and Luo.", 2780],
    ["1539571696357-5a69c17a67c6", "Ronald Mukasa", "Comic timing first, then the turn that catches you off guard.", 2310],
    ["1509967419530-da38b4704bc6", "Patience Auma", "Community theatre regular from Gulu, new to the screen.", 1950],
    ["1530268729831-4b0b9e170218", "Joel Ssempijja", "Physical performer who brings movement into every monologue.", 1420],
  ],

  camp_002: [
    ["1517841905240-472988babdf9", "Grace Kyomugisha", "Passionate ambassador for Uganda's natural heritage and culture.", 5200],
    ["1531123897727-8f129e1688ce", "Harriet Nakabuye", "Environmental advocate and community leader from Jinja.", 4100],
    ["1521146764736-56c929d59c83", "Irene Nassimbwa", "Tourism and hospitality professional with a flair for storytelling.", 3450],
    ["1580489944761-15a19d654956", "Josephine Aol", "Cultural performer and peace advocate from Northern Uganda.", 2890],
    ["1494790108377-be9c29b29330", "Sylvia Namirembe", "Tour guide on the Rwenzori trails and a voice for mountain communities.", 2510],
    ["1520813792240-56fc4a3765a7", "Ritah Kemigisha", "Promotes Kigezi's lakes and crafts through her travel vlog.", 2240],
    ["1548142813-c348350df52b", "Doreen Achan", "Wildlife student championing conservation around Murchison Falls.", 1980],
    ["1489424731084-a5d8b219a5bb", "Phiona Nabukenya", "Runs a Kampala food tour celebrating Ugandan street cuisine.", 1760],
    ["1509967419530-da38b4704bc6", "Mercy Apio", "Teacher bringing Teso dance and song to visiting groups.", 1530],
    ["1567516364473-233c4b6fcfbe", "Joan Kobusingye", "Hospitality graduate focused on eco-lodges in the west.", 1290],
    ["1534751516642-a1af1ef26a56", "Esther Nalwoga", "Photographer documenting the Source of the Nile.", 1050],
    ["1438761681033-6461ffad8d80", "Linda Asiimwe", "Youth mentor promoting domestic tourism among students.", 860],
  ],

  camp_003: [
    ["1508214751196-bcfd4ca60f91", "The Phoenix Collective", "A five-member ensemble known for their electric on-screen chemistry.", 3100],
    ["1519699047748-de8e457a634e", "Spotlight Squad", "Rising group whose coordinated performances leave audiences speechless.", 2450],
    ["1541823709867-1b206113eafd", "Frame Architects", "Experimental film collective blending physical performance with spoken word.", 1800],
    ["1543807535-eceef0bc6599", "Kampala Drama Crew", "Street theatre troupe taking short plays to markets and taxi parks.", 1520],
    ["1529156069898-49953e39b3ac", "Masaka Players", "Friends since school, now a touring comedy ensemble.", 1210],
    ["1517486808906-6ca8b3f04846", "Pearl Theatre Troupe", "Graduates of the Artistry360 class of 2025, performing together.", 940],
  ],

  camp_004: [
    ["1479936343636-73cdc5aae0c3", "Destiny Namukasa", 'Director & lead of "Echoes of Home", an award-worthy debut.', 1500],
    ["1500648767791-00dcc994a43e", "Kevin Mugisha", 'Produced "The Last Bell", a powerful commentary on education.', 1200],
    ["1500917293891-ef795e70e1f6", "Lydia Nakawuki", 'Created short film "Roots", an emotional story of identity.', 980],
    ["1492562080023-ab3db95bfbce", "Moses Tusiime", 'Documentary filmmaker behind "Invisible Heroes" on frontline workers.', 720],
    ["1564564321837-a57b7070ac4f", "Brian Ssali", 'Shot "Boda Dreams" on a phone over one school holiday.', 640],
    ["1535713875002-d1d0cf377fde", "Ivan Kizza", 'Wrote and edited "Second Term", a comedy about exam week.', 560],
    ["1502823403499-6ccfcf4fb453", "Shamim Nakitende", 'Lead in "Grandmother\'s Radio", a story told in Luganda.', 470],
    ["1546961329-78bef0414d7c", "Prossy Namata", 'Directed "Water Day", filmed with her whole class.', 390],
    ["1552058544-f2b08422138a", "Derrick Okello", 'Animator behind the stop-motion short "Clay City".', 310],
  ],

  // ─── Draft ───
  camp_005: [
    ["1506277886164-e25aa3f4ef7f", "Allan Wasswa", "Krump and Afro-fusion, three-time Kampala battle finalist.", 0],
    ["1531427186611-ecfd6d936c79", "Isaac Odongo", "Breakdancer from Lira who teaches free classes on weekends.", 0],
    ["1502823403499-6ccfcf4fb453", "Brenda Akankwasa", "Contemporary dancer blending ballet with Kiga traditional steps.", 0],
    ["1580489944761-15a19d654956", "Vivian Nakimuli", "Dancehall choreographer for music videos across the region.", 0],
    ["1527980965255-d3b416303d12", "Eric Mwesigwa", "Popping specialist and half of the duo Two Left Feet.", 0],
  ],

  // ─── Upcoming ───
  camp_008: [
    ["1573496359142-b8d87734a5a2", "Angella Katusiime", "Model and law student from Mbarara.", 0],
    ["1548142813-c348350df52b", "Cynthia Nanyonga", "Actor and presenter on a youth TV show.", 0],
    ["1544005313-94ddf0286df2", "Gloria Nansubuga", "Monologue Challenge finalist stepping into pageantry.", 0],
    ["1546961329-78bef0414d7c", "Doreen Achan", "Conservation advocate and spoken-word poet.", 0],
    ["1564564321837-a57b7070ac4f", "Timothy Lubega", "Fitness coach and commercial model.", 0],
    ["1590086782957-93c06ef21604", "Joseph Mugerwa", "Stage actor with a decade in community theatre.", 0],
    ["1507591064344-4c6ce005b128", "Arnold Kiggundu", "Brand ambassador and events host.", 0],
    ["1522529599102-193c0d76b5b6", "Hassan Lule", "Musician and actor from Masaka.", 0],
  ],

  camp_009: [
    ["1504257432389-52343af06ae3", "Baraka Mushi", 'Tanzania. "Salt Road", 14 minutes, about fishermen on Lake Victoria.', 0],
    ["1611432579699-484f7990b127", "Aline Uwase", 'Rwanda. "Imvura", a family drama in one rainy afternoon.', 0],
    ["1519085360753-af0119f7cbe7", "Juma Otieno", 'Kenya. "Matatu Nights", a thriller shot entirely after dark.', 0],
    ["1534751516642-a1af1ef26a56", "Wanjiru Kamau", 'Kenya. "Paper Wings", an animated short for children.', 0],
    ["1472099645785-5658abf4ff4e", "Daniel Kigozi", 'Uganda. "The Long Way Home", a road movie in 20 minutes.', 0],
  ],

  // ─── Ended (votes add up to each campaign's final total) ───
  camp_006: [
    ["1534528741775-53994a69daeb", "Sarah Nambooze", "Now the face of a national telecom campaign.", 68400],
    ["1494790108377-be9c29b29330", "Brenda Nankya", "Runner-up, signed by a Nairobi fashion label.", 52100],
    ["1567516364473-233c4b6fcfbe", "Lillian Atuhaire", "Beauty brand ambassador and makeup artist.", 38900],
    ["1509967419530-da38b4704bc6", "Ruth Nakalema", "Commercial model and marketing student.", 31200],
    ["1438761681033-6461ffad8d80", "Teddy Nabwire", "Presenter and voice-over artist.", 24400],
  ],

  camp_007: [
    ["1522529599102-193c0d76b5b6", "David 'Echo' K.", "Soul singer now recording his debut EP.", 31200],
    ["1520813792240-56fc4a3765a7", "Martha Nabatanzi", "Gospel vocalist with a choir of forty.", 22800],
    ["1539571696357-5a69c17a67c6", "Ronnie Okot", "Rapper and producer from Gulu.", 17400],
    ["1489424731084-a5d8b219a5bb", "Sheila Mbabazi", "Afro-jazz singer and songwriter.", 10900],
    ["1530268729831-4b0b9e170218", "Paul Ssebunya", "Busker turned session vocalist.", 6700],
  ],

  camp_010: [
    ["1527980965255-d3b416303d12", "Alexon M.", "Lead in the Winter Showcase's closing play.", 7900],
    ["1580489944761-15a19d654956", "Juliet Namutebi", "Played the mother in the showcase drama.", 6100],
    ["1535713875002-d1d0cf377fde", "Collins Ochen", "Comic lead in the second act.", 4300],
    ["1544005313-94ddf0286df2", "Annet Kyosiimire", "Narrator and ensemble lead.", 2600],
    ["1590086782957-93c06ef21604", "Simon Wamala", "Supporting lead and fight choreographer.", 1500],
  ],

  camp_011: [
    ["1611432579699-484f7990b127", "Grace K.", "Voices the lead in a children's radio drama.", 4600],
    ["1531427186611-ecfd6d936c79", "Edgar Tumwine", "Animation dubbing artist in four languages.", 3300],
    ["1546961329-78bef0414d7c", "Hilda Nakiyimba", "Radio drama regular and audiobook narrator.", 2400],
    ["1507591064344-4c6ce005b128", "Robert Ogwang", "Commercial voice-over artist.", 1500],
  ],
};

// One list, each contestant tagged with its campaign: the shape the Studio
// edits (services/voting/votingStore.ts). ids read vp_<campaign>_<number>.
export const contestantsSeed = Object.entries(votingParticipants).flatMap(([campaignId, list]) =>
  list.map(([photoId, fullName, bio, votes], i) => ({
    id: `vp_${campaignId.slice(5)}_${String(i + 1).padStart(2, "0")}`,
    campaignId,
    fullName,
    number: i + 1,
    photo: photo(photoId),
    bio,
    votes,
  })),
);
