/* Ad Settings Seed */
// Free-tier advertising (MOU 3D, 3E). Accounts belong to The Artistry360 so
// ad revenue is paid to them directly (MOU 8.5); IDs are filled in once opened.
export const adSettingsSeed = {
  general: {
    enabled: true,
    frequencyCapPerHour: 4,
  },
  web: {
    adTagUrl: "",
    preroll: true,
    midrollEveryMinutes: 15,
    skippableAfterSeconds: 5,
  },
  app: {
    admobAppIdAndroid: "",
    admobAppIdIos: "",
    videoUnitAndroid: "",
    videoUnitIos: "",
  },
};
