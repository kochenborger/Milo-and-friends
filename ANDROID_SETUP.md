# Magic Blocks — Android & Google Play Setup (Capacitor + AdMob)

This project is pre-configured with **Capacitor** and **Google AdMob** for Google Play Families Policy (child-directed, General rating, non-personalized ads, bottom banner slot separated from controls).

## AdMob IDs Configured
- **App ID**: `ca-app-pub-4624704514277154~3275113443`
- **Banner Ad Unit ID**: `ca-app-pub-4624704514277154/8417639813`
- **Rewarded Video Ad Unit ID (+ Stars)**: `ca-app-pub-4624704514277154/7134467403`
- **`app-ads.txt`**: Located at `public/app-ads.txt`

## 1. Build the Web Bundle & Create the Android Project
Run these commands locally after exporting the project:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
```

## 2. Add Your AdMob App ID to `AndroidManifest.xml`
Open `android/app/src/main/AndroidManifest.xml` and add the following `<meta-data>` tag inside `<application>`:

```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-4624704514277154~3275113443" />
```

Also ensure `INTERNET` and `ACCESS_NETWORK_STATE` permissions exist in `<manifest>`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

## 3. Open in Android Studio & Build the `.aab`
```bash
npx cap open android
```
Inside Android Studio: **Build > Generate Signed Bundle / APK > Android App Bundle (.aab)**.

> **Testing safety:** `src/game/ads.ts` automatically uses test ads during dev builds (`!import.meta.env.PROD`). Before testing on a real device with a production build, set `VITE_ADMOB_TEST_MODE=true` so you never click live ads on your own device.

## 4. Google Play Console Checklist (Families Policy)
- **Privacy Policy URL**: Host a simple free page (e.g., GitHub Pages / Google Sites) matching the in-app **Privacy** modal text.
- **`app-ads.txt`**: Upload `public/app-ads.txt` to the root of your developer website domain.
- **Target Audience & Content**: Declare child-directed audience and confirm ads use `tagForChildDirectedTreatment`, `tagForUnderAgeOfConsent`, `MaxAdContentRating.General`, and `npa: true`.
- **Data Safety Form**: Declare that the **Google Mobile Ads (AdMob) SDK** is included for serving non-personalized ads (may collect approximate diagnostics/ad-performance data as defined by Google's SDK disclosure guide).
