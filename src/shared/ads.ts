import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
  MaxAdContentRating,
  RewardAdPluginEvents,
} from '@capacitor-community/admob';

export const ADMOB_APP_ID = 'ca-app-pub-4624704514277154~3275113443';
export const ADMOB_BANNER_AD_UNIT_ID = 'ca-app-pub-4624704514277154/8417639813';
export const ADMOB_REWARDED_AD_UNIT_ID = 'ca-app-pub-4624704514277154/7134467403';

export type RewardedAdResult = 'REWARDED' | 'DISMISSED' | 'WEB_PREVIEW' | 'ERROR';

/**
 * Use test ads in development or when VITE_ADMOB_TEST_MODE="true".
 * Production Android builds serve real ads from ADMOB_BANNER_AD_UNIT_ID.
 */
const USE_TEST_ADS =
  !import.meta.env.PROD || import.meta.env.VITE_ADMOB_TEST_MODE === 'true';

let initialized = false;
let bannerShown = false;

export function isNativeAndroidOrIOS(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Initializes Google AdMob strictly configured for Google Play Families Policy:
 * - Child-directed treatment (COPPA) enabled
 * - Under age of consent (TFUA) enabled
 * - General (G) max ad content rating
 * - Coarse location collection disabled
 */
export async function initializeFamilyAds(): Promise<void> {
  if (!isNativeAndroidOrIOS() || initialized) return;
  try {
    await AdMob.initialize({
      initializeForTesting: USE_TEST_ADS,
      tagForChildDirectedTreatment: true,
      tagForUnderAgeOfConsent: true,
      maxAdContentRating: MaxAdContentRating.General,
      coarseLocationCollectionEnabled: false,
    });
    initialized = true;
  } catch {
    // Gracefully stay playable offline if AdMob fails to initialize
  }
}

/**
 * Displays a non-personalized (npa: true) bottom banner ad inside the reserved edge zone.
 */
export async function showBottomBannerAd(): Promise<void> {
  if (!isNativeAndroidOrIOS() || bannerShown) return;
  try {
    await initializeFamilyAds();
    if (!initialized) return;
    await AdMob.showBanner({
      adId: ADMOB_BANNER_AD_UNIT_ID,
      adSize: BannerAdSize.BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: USE_TEST_ADS,
      npa: true,
    });
    bannerShown = true;
  } catch {
    // Ignore ad load failures so gameplay is never blocked
  }
}

export async function hideBottomBannerAd(): Promise<void> {
  if (!isNativeAndroidOrIOS() || !bannerShown) return;
  try {
    await AdMob.hideBanner();
    bannerShown = false;
  } catch {
    // Ignore
  }
}

export async function syncAdsMutedState(muted: boolean): Promise<void> {
  if (!isNativeAndroidOrIOS() || !initialized) return;
  try {
    await AdMob.setApplicationMuted({ muted });
  } catch {
    // Ignore
  }
}

let rewardedInFlight = false;

/**
 * Prepares and displays a non-personalized, family-safe rewarded video ad
 * for earning +1 Star in the Style Shop.
 * Returns 'WEB_PREVIEW' on web browsers so the UI can show an explicit test preview.
 */
export async function showRewardedStarAd(): Promise<RewardedAdResult> {
  if (!isNativeAndroidOrIOS()) {
    return 'WEB_PREVIEW';
  }
  if (rewardedInFlight) {
    return 'ERROR';
  }

  rewardedInFlight = true;
  let earnedReward = false;
  let rewardedHandle: { remove: () => Promise<void> } | null = null;

  try {
    await initializeFamilyAds();
    if (!initialized) return 'ERROR';

    rewardedHandle = await AdMob.addListener(
      RewardAdPluginEvents.Rewarded,
      () => {
        earnedReward = true;
      }
    );

    await AdMob.prepareRewardVideoAd({
      adId: ADMOB_REWARDED_AD_UNIT_ID,
      isTesting: USE_TEST_ADS,
      npa: true,
      immersiveMode: true,
    });

    const rewardItem = await AdMob.showRewardVideoAd({
      adId: ADMOB_REWARDED_AD_UNIT_ID,
    });

    if (rewardItem && rewardItem.amount > 0) {
      earnedReward = true;
    }

    return earnedReward ? 'REWARDED' : 'DISMISSED';
  } catch {
    return earnedReward ? 'REWARDED' : 'ERROR';
  } finally {
    rewardedInFlight = false;
    if (rewardedHandle) {
      try {
        await rewardedHandle.remove();
      } catch {
        // Ignore cleanup failure
      }
    }
  }
}
