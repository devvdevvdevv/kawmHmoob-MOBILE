# How to make a new EAS dev build (2026-11-25)

**Why now:** the dev build on the phone predates AdMob and expo-notifications, so ads and daily
reminders silently do nothing on it. A new build includes their native code.

**Already set up in the repo:**
- `eas.json` has a `development` profile (dev client, internal, Android APK, env vars).
- `app.json` has the EAS `projectId` and `owner: veddveddvedd`.
- `expo-dev-client`, `expo-notifications`, and `react-native-google-mobile-ads@16.5.0` are installed.

## Steps (Android)

1. **Install the EAS tool** (once):
   ```
   npm install -g eas-cli
   ```
2. **Log in** (once) with the Expo account that owns the project (`veddveddvedd`):
   ```
   eas login
   eas whoami
   ```
3. **Start the build** from the `kawmHmoob-MOBILE` folder:
   ```
   eas build --profile development --platform android
   ```
   - It runs on Expo's servers, usually 10–20 minutes (longer in the free queue).
   - If it asks to generate an Android keystore, say **yes** (EAS stores it for you).
   - When it finishes it prints a **link and a QR code**.
4. **Install it on the phone:** open the link (or scan the QR) on the phone and download and
   install the APK. Allow "install unknown apps" if Android asks. It replaces the old dev build.
5. **Run the app against it** from the `kawmHmoob-MOBILE` folder:
   ```
   npx expo start --dev-client -c
   ```
   Then open the new dev build on the phone; it connects to the server (same Wi-Fi, or scan the
   QR in the terminal).

## After it's installed: what to check
- **Ads:** finish a lesson as a free user. You should see a Google **test** ad (dev builds always
  use test ads). Never tap real ads on your own device.
- **Reminders:** the daily-reminder offer appears after a first finished lesson / story.
- **Then the rest of the phone test list** in `notes/2026-11-23-author-checklist.md` §6.

## Before a real store build (not needed for this dev build)
- `app.json` → `react-native-google-mobile-ads` → `androidAppId` is Google's **sample** id
  (`ca-app-pub-3940256099942544~…`). Replace it with your real AdMob app id, and set the real
  ad unit ids, before a production build.
- Then `eas build --profile production --platform android`, and submit with `eas submit`.

## If something goes wrong
- **"Not logged in" / wrong account:** `eas logout`, then `eas login` with the owner account.
- **The build fails on dependencies:** don't upgrade `react-native-google-mobile-ads` past 16.5.0
  (17+ needs a newer React Native than Expo SDK 54); see `src/lib/ads.js`.
- **The phone still behaves like the old build:** make sure you opened the NEW app (uninstall
  the old dev build if two are installed), and restart Metro with `-c`.
