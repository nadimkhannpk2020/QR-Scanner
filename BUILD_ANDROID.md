# Building Android APK & Play Store AAB — Qr scanner

- **App Name:** `Qr scanner`
- **Package Name:** `com.Qrscanner.hamiflab`
- **Developer:** `Created & Developed by Hamiflab`

---

## Option 1: Build APK & AAB Automatically on GitHub (No Android Studio Needed)

1. Push this project to a GitHub repository.
2. Open the **Actions** tab and run **Build Android APK & Play Store AAB**.
3. Download both artifacts from the completed workflow run:
   - **`Qr-scanner-APK`** → install directly on your Android phone.
   - **`Qr-scanner-PlayStore-AAB`** (`.aab`) → upload to Google Play Console.

To sign the Play Store `.aab` automatically in GitHub Actions, add these 4 Repository Secrets:
- `ANDROID_KEYSTORE_BASE64` (base64 of your `.jks` keystore file)
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

---

## Option 2: Build Locally in Android Studio / Terminal

1. Build the web app and copy into Android assets:
   ```bash
   npm install
   npx vite build --base=./
   mkdir -p android/app/src/main/assets/www
   cp -r dist/* android/app/src/main/assets/www/
   ```
2. Open the `android/` folder in **Android Studio** (or run Gradle directly):
   - **APK (personal install):**
     ```bash
     cd android
     gradle assembleRelease
     ```
     Output: `android/app/build/outputs/apk/release/app-release.apk`
   - **AAB (Google Play Store upload):**
     ```bash
     cd android
     gradle bundleRelease
     ```
     Output: `android/app/build/outputs/bundle/release/app-release.aab`

3. Generate a release keystore (one-time) for Play Store signing:
   ```bash
   keytool -genkey -v -keystore release.keystore -alias qrscanner -keyalg RSA -keysize 2048 -validity 10000
   ```

---

## Replacing Google AdMob Test IDs Before Play Store Release

Currently, **Google's official Test IDs** are enabled by default:
- Test App ID: `ca-app-pub-3940256099942544~3347511713`
- Test Banner Ad Unit ID: `ca-app-pub-3940256099942544/6300978111`

Before publishing live, replace them with your real AdMob IDs in:
1. `android/app/src/main/AndroidManifest.xml` (`com.google.android.gms.ads.APPLICATION_ID`)
2. `android/app/src/main/java/com/Qrscanner/hamiflab/ads/AdMobConfig.kt`
3. `src/config/admobConfig.ts`
