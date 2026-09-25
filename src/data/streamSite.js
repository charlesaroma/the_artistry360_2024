// What stream.theartistry360.com shows, controlled from the Studio.
export const streamSiteSeed = {
  community: {
    enabled: true,
    heading: "Join the Artistry360 community",
    body: "Get new releases, class times and behind-the-scenes first.",
    channelUrl: "",
    groupUrl: "",
  },
  hero: {
    featuredIds: ["ttl_001", "ttl_002"],
  },
  // Home page rows, top to bottom. `source` tells the stream site what to list.
  rows: [
    { id: "continue", label: "Continue Watching", source: "continue", enabled: true },
    { id: "new", label: "New Releases", source: "new", enabled: true },
    { id: "live", label: "Live Classes This Week", source: "live", enabled: true },
    { id: "free", label: "Free to Watch", source: "tier:free", enabled: true },
    { id: "classes", label: "Class Replays", source: "type:class", enabled: true },
    { id: "films", label: "Films", source: "type:film", enabled: true },
    { id: "drama", label: "Drama", source: "category:cat_drama", enabled: false },
  ],
  announcement: {
    enabled: false,
    text: "",
    linkLabel: "",
    linkUrl: "",
  },
};
