/* Stream Payment Kinds */
export const STREAM_KIND = { subscription: "New subscription", renewal: "Renewal", ppv: "Pay-per-view" };

/** In-app payments go through Apple or Google, not PesaPal. */
export const isAppStore = (method) => method === "App Store" || method === "Google Play";
