/* Talent Options */
// The lists behind every talent dropdown (Studio form, filters, public
// roster). One place, so the Studio and the site always agree on labels.

/** Film disciplines, grouped the way a crew list is. */
export const DISCIPLINE_GROUPS = [
  { label: "Performance", roles: ["Actor", "Model", "Voice artist", "Dancer", "Musician", "Presenter / Host", "Stunt performer"] },
  { label: "Camera & light", roles: ["Director of photography (DOP)", "Camera operator", "Photographer", "Drone operator", "Gaffer / Lighting"] },
  { label: "Direction & story", roles: ["Director", "Assistant director", "Screenwriter", "Script supervisor"] },
  { label: "Production", roles: ["Producer", "Production manager", "Casting director", "Location manager"] },
  { label: "Post-production", roles: ["Editor", "Colourist", "Sound designer", "Composer", "VFX / Motion artist"] },
  { label: "Art & style", roles: ["Production designer", "Costume designer", "Makeup artist", "Hair stylist"] },
];
export const DISCIPLINES = DISCIPLINE_GROUPS.flatMap((g) => g.roles);
export const groupOf = (role) => DISCIPLINE_GROUPS.find((g) => g.roles.includes(role))?.label;

/** Suggested skills per group; staff can also type their own. */
export const SKILL_SUGGESTIONS = {
  Performance: ["Screen acting", "Stage acting", "Method acting", "Improvisation", "Comedy", "Drama", "Voice acting", "Accents", "Screen combat", "Stunts", "Singing", "Choreography", "Runway", "Commercial modelling", "Hosting"],
  "Camera & light": ["Cinematography", "Steadicam", "Gimbal", "Drone (licensed)", "Lighting design", "Colour science", "Portrait photography", "Stills on set", "Documentary shooting"],
  "Direction & story": ["Directing actors", "Shot listing", "Storyboarding", "Screenwriting", "Script editing", "Continuity", "Acting coach"],
  Production: ["Budgeting", "Scheduling", "Casting", "Location scouting", "Permits", "Crew management"],
  "Post-production": ["Premiere Pro", "DaVinci Resolve", "Final Cut Pro", "Colour grading", "Sound mixing", "Foley", "Scoring", "After Effects", "Subtitling"],
  "Art & style": ["Set design", "Props", "Wardrobe", "SFX makeup", "Beauty makeup", "Hair styling", "Period styling"],
};

export const EXPERIENCE = ["New (under 1 year)", "1–3 years", "3–5 years", "5–10 years", "10+ years"];
export const LANGUAGES = ["English", "Luganda", "Swahili", "Runyankole", "Rukiga", "Lusoga", "Acholi", "Lango", "Ateso", "Lugbara", "French", "Other"];
export const BASES = ["Kampala", "Entebbe", "Wakiso", "Mukono", "Jinja", "Mbarara", "Gulu", "Mbale", "Fort Portal", "Masaka", "Lira", "Arua", "Outside Uganda"];

/** Can the agency put them forward right now? */
export const AVAILABILITY = [
  { value: "available", label: "Available", chip: "border-success/20 bg-success-muted text-success" },
  { value: "on-project", label: "On a project", chip: "border-warning/20 bg-warning-muted text-warning" },
  { value: "unavailable", label: "Unavailable", chip: "border-danger/20 bg-danger-muted text-danger" },
];
export const availabilityOf = (value) => AVAILABILITY.find((a) => a.value === value) ?? AVAILABILITY[0];

/** "Actor · Director": the main discipline and the next one. */
export const rolesLine = (t, count = 2) => [t.primaryRole, ...(t.otherRoles ?? [])].slice(0, count).join(" · ");

/** "T-007" → "t-007": the public URL slug. */
export const talentSlug = (talentId) => talentId.toLowerCase();
