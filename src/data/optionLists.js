/* Option Lists Seed */
// The editable dropdown lists behind Studio forms. Staff add to them from the
// form itself ("+ Add") so a missing language or location never sends anyone
// to another page. Fixed scales stay in code: age ratings, access tiers,
// availability, experience bands.
export const optionListsSeed = {
  /** Spoken languages: a title's language and the languages a talent speaks. */
  languages: ["English", "Luganda", "Swahili", "Runyankole", "Rukiga", "Lusoga", "Acholi", "Lango", "Ateso", "Lugbara", "French", "Other"],
  /** Where talent is based. */
  bases: ["Kampala", "Entebbe", "Wakiso", "Mukono", "Jinja", "Mbarara", "Gulu", "Mbale", "Fort Portal", "Masaka", "Lira", "Arua", "Outside Uganda"],
  /** Film disciplines, grouped the way a crew list is. Added ones join "Other". */
  disciplineGroups: [
    { label: "Performance", roles: ["Actor", "Model", "Voice artist", "Dancer", "Musician", "Presenter / Host", "Stunt performer"] },
    { label: "Camera & light", roles: ["Director of photography (DOP)", "Camera operator", "Photographer", "Drone operator", "Gaffer / Lighting"] },
    { label: "Direction & story", roles: ["Director", "Assistant director", "Screenwriter", "Script supervisor"] },
    { label: "Production", roles: ["Producer", "Production manager", "Casting director", "Location manager"] },
    { label: "Post-production", roles: ["Editor", "Colourist", "Sound designer", "Composer", "VFX / Motion artist"] },
    { label: "Art & style", roles: ["Production designer", "Costume designer", "Makeup artist", "Hair stylist"] },
  ],
  newsCategories: ["Event", "Announcement", "Blog", "News"],
  /** "Alumni" photos fill the alumni slider on /gallery; the rest are grid filters. */
  galleryCategories: ["On Set", "Behind the Scenes", "Events", "Portraits", "Alumni"],
  votingCategories: ["Acting", "Beauty", "Dance", "Film", "Music", "Pageant"],
};
