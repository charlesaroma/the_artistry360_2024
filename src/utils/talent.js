/* Talent Options */
// Fixed talent lists and helpers. Disciplines, languages and locations are
// editable lists (data/optionLists.js, services/studio/optionsApi.ts).

/** The main discipline's group, for ordering skill suggestions. Groups are
 * editable (data/optionLists.js), so they are passed in. */
export const groupOf = (role, groups = []) => groups.find((g) => g.roles.includes(role))?.label;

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
