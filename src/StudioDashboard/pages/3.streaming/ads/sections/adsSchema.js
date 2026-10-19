/* Ads Schema */
import { z } from "zod";
import { optionalHttpsUrl } from "@/utils/links";

const optionalUrl = optionalHttpsUrl("Paste the full ad tag URL from Ad Manager.");
// Empty is allowed (not set up yet); otherwise the exact AdMob shapes, app ID with ~ and ad unit with /.
const admobApp = z.union([z.literal(""), z.string().trim().regex(/^ca-app-pub-\d{16}~\d{10}$/, "Looks like ca-app-pub-0000000000000000~0000000000")]);
const admobUnit = z.union([z.literal(""), z.string().trim().regex(/^ca-app-pub-\d{16}\/\d{10}$/, "Looks like ca-app-pub-0000000000000000/0000000000")]);

export const adsSchema = z.object({
  general: z.object({
    enabled: z.boolean(),
    frequencyCapPerHour: z.coerce.number().int().min(1).max(20),
  }),
  web: z.object({
    adTagUrl: optionalUrl,
    preroll: z.boolean(),
    midrollEveryMinutes: z.coerce.number().int().min(0, "0 turns mid-rolls off.").max(60),
    skippableAfterSeconds: z.coerce.number().int().min(0).max(30),
  }),
  app: z.object({
    admobAppIdAndroid: admobApp,
    admobAppIdIos: admobApp,
    videoUnitAndroid: admobUnit,
    videoUnitIos: admobUnit,
  }),
});
