/* Classes Seed */
// Plain data only: this is cached as JSON (persisted query), so icons are
// named here and resolved to components in Curriculum.jsx.
export const classesData = {
  // Hero Section
  tiers: [
    {
      id: "01",
      anchor: "beginner", // the Curriculum entry it links to
      tagline: "Foundations, voice and confidence",
      number: "1",
      title: "BEGINNER CLASSES",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=500&h=500", 
    },
    {
      id: "02",
      anchor: "intermediate", // the Curriculum entry it links to
      tagline: "Character work and the camera",
      number: "2",
      title: "INTERMEDIATE CLASSES",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=500&h=500",
    },
    {
      id: "03",
      anchor: "advanced", // the Curriculum entry it links to
      tagline: "Professional projects on set",
      number: "3",
      title: "ADVANCED CLASSES",
      image: "https://images.unsplash.com/photo-1543807535-eceef0bc6599?auto=format&fit=crop&q=80&w=500&h=500",
    },
  ],

  // Vertical Curriculum Breakdown
  curriculum: [
    {
      id: "beginner",
      title: "BEGINNER CLASS",
      description: "Step into the world of acting with foundational and highly inspiring courses where you'll discover new basic acting skills and potential in an supportive environment.",
      icon: "star",
    },
    {
      id: "intermediate",
      title: "INTERMEDIATE",
      description: "Elevate your skills as an actor and take a deep dive into character work and film production workflows through our comprehensive hands-on instruction.",
      icon: "lightbulb",
    },
    {
      id: "advanced",
      title: "ADVANCED",
      description: "Take on our focused, high-level curriculum that guides aspiring masters to professional success through intense rehearsals, live and set camera projects designed to hone your on-screen instinct.",
      icon: "hourglass",
    }
  ],
  centerImage: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=600&h=1200", // Tall vertical image

  // Acting Potential Gallery
  potentialImages: [
    { id: 1, image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=400&h=400" },
    { id: 2, image: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&q=80&w=400&h=400" },
    { id: 3, image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400&h=400" },
    { id: 4, image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400&h=400" },
    { id: 5, image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400&h=400" },
    { id: 6, image: "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&q=80&w=400&h=400" },
  ],

  // Class Photos Timeline
  classYears: [
    {
      year: "2020",
      label: "Class Of",
      subLabel: "Meet our alumni 2020",
      image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=1200&h=800"
    },
    {
      year: "2021",
      label: "Class Of",
      subLabel: "Meet our alumni 2021",
      image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=1200&h=800"
    },
    {
      year: "2022",
      label: "Class Of",
      subLabel: "Meet our alumni 2022",
      image: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=1200&h=800"
    },
    {
      year: "2023",
      label: "Class Of",
      subLabel: "Meet our alumni 2023",
      image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&q=80&w=1200&h=800"
    },
    {
      year: "2024",
      label: "Class Of",
      subLabel: "Meet our alumni 2024",
      image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=1200&h=800"
    }
  ]
};
