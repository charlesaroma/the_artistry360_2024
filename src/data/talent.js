/* Talent Seed */
// The one talent list. The Studio manages it (Website › Talent); the public
// roster is derived from it through an allowlist (profilesApi PUBLIC_FIELDS),
// so lastName, phone and email never reach the site's pages. In this demo the
// seed ships in the site bundle, so it holds no private details: the agency
// adds those in the Studio, and they stay in that browser until the API lands.

export const talentSeed = [
  {
    id: "t-001",
    talentId: "T-001",
    firstName: "Alexon",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Actor",
    otherRoles: ["Director", "Screenwriter", "Photographer"],
    experience: "10+ years",
    base: "Kampala",
    languages: ["English", "Luganda"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Alexon is an inspirational actor, actor's director, and one of the greatest acting coaches in Uganda, impacting the journeys of over 300 aspiring actors, in addition to his acting expertise, he is a skilled writer and has extensive experience in photography and videography. His work ethic, self-love, and commitment to empowering the youth have made him a true leader and a blessing to the community he serves.",
    profileImg: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Voice Acting", "Directing", "Scriptwriting", "Photography"],
    projects: [
      { id: 1, title: "Sanyu", description: "Lead role in the critically acclaimed drama series.", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600&h=400" },
      { id: 2, title: "24 Hours", description: "Supporting role in the fast-paced action thriller.", image: "https://images.unsplash.com/photo-1543807535-eceef0bc6599?auto=format&fit=crop&q=80&w=600&h=400" }
    ]
  },
  {
    id: "t-002",
    talentId: "T-002",
    firstName: "Derrick",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Actor",
    otherRoles: [],
    experience: "3–5 years",
    base: "Kampala",
    languages: ["English", "Luganda"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Derrick is a multifaceted performer with a remarkable ability to immerse himself in complex characters. His expressive range allows him to seamlessly transition between diverse roles, captivating audiences with his powerful and nuanced portrayals. Derrick's dedication to his craft and his commitment to pushing the boundaries of his abilities have solidified his reputation as a rising star in the Ugandan entertainment industry.",
    profileImg: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Method Acting", "Screen Combat", "Improvisation"],
    projects: [
      { id: 1, title: "27 Guns", description: "Featured role in the historical docudrama.", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600&h=400" }
    ]
  },
  {
    id: "t-003",
    talentId: "T-003",
    firstName: "Viboyo",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Musician",
    otherRoles: ["Actor", "Composer"],
    experience: "10+ years",
    base: "Mbale",
    languages: ["English", "Luganda", "Swahili"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Meet Viboyo, a luminary in Uganda's vibrant music scene and a true maestro of storytelling through sound. With a career deeply rooted in the rhythm of life, Viboyo has become a force to be reckoned with, shaping the narrative of Ugandan music. From heartfelt love anthems that tug at the soul to high-energy party tracks that ignite the dance floor, Viboyo's versatility knows no boundaries.",
    profileImg: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Musical Film", "Vocal Performance", "Songwriting"],
    projects: []
  },
  {
    id: "t-004",
    talentId: "T-004",
    firstName: "Karungi",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Actor",
    otherRoles: ["Musician"],
    experience: "5–10 years",
    base: "Kampala",
    languages: ["English", "Runyankole"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Karungi is a seasoned artist, showcasing her talent as a skilled vocalist, accomplished musician, and versatile actor with years of experience. Her multifaceted abilities have allowed her to excel in a variety of creative endeavors, captivating audiences with her powerful performances and musical prowess. Karungi's unwavering commitment to her craft, combined with her diverse skillset, have solidified her reputation as a prominent figure in the Ugandan entertainment industry.",
    profileImg: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Vocalist", "Screen Acting", "Musician"],
    projects: []
  },
  {
    id: "t-005",
    talentId: "T-005",
    firstName: "Edith",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Actor",
    otherRoles: ["Voice artist"],
    experience: "3–5 years",
    base: "Wakiso",
    languages: ["English", "Luganda"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Edith is a dedicated and passionate actor with over three years of experience in the film industry. Known for her versatility and adaptability, she excels in voice modulation, movement, and character development, consistently delivering compelling and nuanced performances. With a keen eye for detail and a deep understanding of storytelling, Edith brings a unique and captivating presence to every project, combining her determination and reliability with an exceptional command of her craft.",
    profileImg: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Character Acting", "Voice Modulation", "Movement"],
    projects: []
  },
  {
    id: "t-006",
    talentId: "T-006",
    firstName: "Swabrah",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Actor",
    otherRoles: ["Dancer"],
    experience: "1–3 years",
    base: "Kampala",
    languages: ["English", "Swahili"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Swabrah is a dynamic and self-driven individual with a diverse array of interests and pursuits. As an adventurous and creative person, Ampereeza has a particular passion for the performing arts, among many other creative endeavors. Her versatility and unwavering dedication have allowed her to explore a wide range of creative avenues, showcasing her talents and enriching the cultural landscape of her community.",
    profileImg: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Contemporary Arts", "Improv", "Dancing"],
    projects: []
  },
  {
    id: "t-007",
    talentId: "T-007",
    firstName: "Derrick",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Actor",
    otherRoles: [],
    experience: "3–5 years",
    base: "Entebbe",
    languages: ["English", "Luganda"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Derrick is a remarkable Ugandan individual who seamlessly blends the realms of science and the screen. As a trained Biotechnologist, he is driven by an unwavering commitment to innovation and discovery, yet his extraordinary abilities extend beyond the laboratory as he is also a mesmerizing actor whose captivating presence commands the spotlight. With a versatile skill set, Derrick transforms himself into unforgettable characters, imbuing each role with magnetic charisma and raw emotional depth that leaves audiences spellbound and challenges their perceptions.",
    profileImg: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Scientific Consultation", "Lead Actor", "Intense Drama"],
    projects: []
  },
  {
    id: "t-008",
    talentId: "T-008",
    firstName: "Morris",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Actor",
    otherRoles: ["Stunt performer"],
    experience: "3–5 years",
    base: "Jinja",
    languages: ["English", "Lusoga"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "He is a dedicated and ambitious actor with over three years of experience in the film industry. Morris brings passion and reliability to every role, showcasing his versatility, particularly in detective characters. His exceptional ability to convey a wide range of emotions in unique ways makes him a standout performer. Truly, a devoted actor at heart.",
    profileImg: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Detective Roles", "Dramatic Range", "Stunts"],
    projects: []
  },
  {
    id: "t-009",
    talentId: "T-009",
    firstName: "Georgina",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Actor",
    otherRoles: [],
    experience: "1–3 years",
    base: "Kampala",
    languages: ["English", "Luganda"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Gina is a captivating actress with a flair for embodying multifaceted characters, she brings a fresh perspective to every role. Her performances are marked by a magnetic charisma and an innate ability to evoke deep emotional resonance. Whether tackling intense dramas or light-hearted scenes, Gina effortlessly adapts, showcasing her range and depth.",
    profileImg: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Emotional Resonance", "Comedy", "Intense Dramas"],
    projects: []
  },
  {
    id: "t-010",
    talentId: "T-010",
    firstName: "Charles",
    lastName: "", // private: the agency fills it in; never public
    primaryRole: "Screenwriter",
    otherRoles: ["Musician"],
    experience: "1–3 years",
    base: "Kampala",
    languages: ["English"],
    availability: "available",
    published: true,
    phone: "",
    email: "",
    shortBio: "Charles is a multitalented individual who excels in various domains. As a web developer and software engineer, he is proficient in crafting digital solutions that cater to the needs of his clients. Beyond his technical expertise, Charles is also an avid writer, guitarist and a talented actor, showcasing his versatility and creative prowess. His ability to seamlessly blend his technical skills with his artistic inclinations has allowed him to make meaningful contributions across different industries.",
    profileImg: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400&h=400",
    headerImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=800&h=1000",
    skills: ["Software Developer", "Guitarist", "Creative Writer"],
    projects: []
  }
];
