/**
 * Centralized Google AdMob Configuration (Test Mode by Default)
 *
 * IMPORTANT — Play Store Compliance:
 * Uses official Google AdMob Test App ID and Test Banner Ad Unit IDs during development.
 * Before publishing to Google Play Store, replace these values with your real AdMob IDs
 * from https://admob.google.com/
 */
export const ADMOB_CONFIG = {
  isTestMode: true,

  // Official Google AdMob Android Test App ID
  // Replace with your real App ID (ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY) for production
  appId: 'ca-app-pub-3940256099942544~3347511713',

  // Official Google AdMob Android Test Banner Ad Unit IDs
  // Replace each with your real Banner Ad Unit ID (ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ)
  bannerAdUnitIds: {
    scannerScreen: 'ca-app-pub-3940256099942544/6300978111',
    resultScreen: 'ca-app-pub-3940256099942544/6300978111',
  },

  // Anchored Adaptive Banner spec (Google AdMob recommended responsive format)
  format: 'ANCHORED_ADAPTIVE_BANNER',
  standardHeightDp: 50,
} as const;

export type AdPlacement = keyof typeof ADMOB_CONFIG.bannerAdUnitIds;
