/* Stream Site Seed */
// What stream.theartistry360.com shows, controlled from the Studio.
export const streamSiteSeed = {
  community: {
    enabled: true,
    heading: "Join the Artistry360 community",
    body: "Get new releases and behind-the-scenes first.",
    // Sample links for the demo; replace with the real ones here in the Studio.
    channelUrl: "https://whatsapp.com/channel/0029VaA360StreamSample",
    groupUrl: "https://chat.whatsapp.com/A360StreamCommunitySample",
  },
  hero: {
    featuredIds: ["ttl_001", "ttl_002"],
  },
  // Home page rows, top to bottom. `source` tells the stream site what to list.
  rows: [
    { id: "trending", label: "Most Watched", source: "trending", enabled: true },
    { id: "continue", label: "Continue Watching", source: "continue", enabled: true },
    { id: "new", label: "New Releases", source: "new", enabled: true },
    { id: "free", label: "Free to Watch", source: "tier:free", enabled: true },
    { id: "bts", label: "Behind the Scenes", source: "type:bts", enabled: true },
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
