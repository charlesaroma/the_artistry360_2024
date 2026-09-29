/* Monologue Seed */
// Showcase clips per talent, keyed by public talent ID. The Studio adds more
// (a YouTube link, or an upload that plays from the video provider).
const SAMPLE = "https://storage.googleapis.com/gtv-videos-bucket/sample/";

export const monologuesSeed = [
  { id: "mono_001", talentId: "T-001", title: "Dramatic monologue: The Letter", source: "upload", url: `${SAMPLE}ForBiggerBlazes.mp4`, duration: 15, createdAt: "2026-08-02T10:00:00Z" },
  { id: "mono_002", talentId: "T-001", title: "Comedic piece: Market Day", source: "upload", url: `${SAMPLE}ForBiggerEscapes.mp4`, duration: 15, createdAt: "2026-07-18T10:00:00Z" },
  { id: "mono_003", talentId: "T-002", title: "Classical: Okot p'Bitek, Song of Lawino", source: "upload", url: `${SAMPLE}ForBiggerJoyrides.mp4`, duration: 15, createdAt: "2026-08-20T10:00:00Z" },
];
