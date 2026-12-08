# Putting Tindahan ni Lola on the Google Play Store

This folder already has everything the Android build needs:

| Folder / file | What it is |
|---|---|
| `game/` | The game itself (HTML, JS, fonts, Three.js), fully offline |
| `android-app/` | Capacitor 9 Android project: landscape-locked, full screen, targets Android API 37 |
| `android-app/bridge.js` | Connects the game to real AdMob ads and Google Play Billing |
| `.github/workflows/android.yml` | Builds the signed `.aab` (for Play) and a test `.apk` on GitHub, so you don't need Android Studio |

Expect the whole process to take **about 3 to 4 weeks**, mostly because of Google's required 14-day closed test.

---

## Step 1. Put the game in its own private GitHub repository

The game is currently in the `Printella-site` repo, which is **public**, so anyone could copy your code. Put it in its own **private** repo, e.g. `tindahan-ni-lola`, and make this folder (`tindahan-ni-lola/`) the root of that repo. The workflow expects `game/`, `android-app/` and `.github/` at the top level.

## Step 2. Create your Google Play developer account

1. Go to <https://play.google.com/console/signup> and pay the one-time **US$25** fee.
2. Choose the account type:
   - **Personal**: easiest to open. You must run a **closed test with at least 12 testers for 14 days in a row** before you can publish (Step 9).
   - **Organization** (e.g. if Printella is a registered business): you need a **D-U-N-S number** (free from Dun & Bradstreet, takes days to weeks). You don't have to do the 12-tester test.
3. Complete identity verification (government ID). Use the same legal name as your payments profile.

## Step 3. Decide the package name (permanent)

It's currently set to `com.printella.tindahannilola`. **Once you upload a build, you can never change it.** If you want a different one, change it in all three places now:
- `android-app/capacitor.config.json` → `appId`
- `android-app/android/app/build.gradle` → `namespace` and `applicationId`
- The Java package folder and the `package` line in `MainActivity.java`

## Step 4. Create your upload key

On any computer with Java installed:

```bash
keytool -genkeypair -v -keystore upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

- **Back up `upload.jks` and its passwords** (e.g. Google Drive + a USB drive). Without it you can't publish updates. Google can reset it, but that takes days.
- Never commit it to Git (it's already in `.gitignore`).

Convert it for GitHub:

```bash
base64 -w0 upload.jks > upload.b64      # Mac: base64 -i upload.jks -o upload.b64
```

In the repo on GitHub: **Settings → Secrets and variables → Actions → New repository secret**, add:

| Secret | Value |
|---|---|
| `KEYSTORE_BASE64` | contents of `upload.b64` |
| `KEYSTORE_PASSWORD` | the keystore password |
| `KEY_ALIAS` | `upload` |
| `KEY_PASSWORD` | the key password |

## Step 5. Build the app

GitHub → **Actions → Android build → Run workflow** (enter a version like `1.0.0`). About 10 minutes later, download the build's **artifact** zip. It contains:
- `app-release.aab`: this is what you upload to Play.
- `app-debug.apk`: install it on your own Android phone to test (allow "install unknown apps").

Every run gets a higher `versionCode` automatically, which Play requires for each upload.

**Test on a real phone before anything else**, especially a cheap/old one: title screen 3D, a full day, the sukli panel, and the back button.

## Step 6. Ads (AdMob)

The ad and purchase code uses Google's **test** IDs right now, so testing is safe.

1. Create an account at <https://admob.google.com>, add an Android app, and create two ad units: **Interstitial** and **Rewarded**.
2. Replace the test IDs:
   - `android-app/bridge.js` → `AD.interstitial`, `AD.rewarded`, and set `testing: false`
   - `android-app/android/app/src/main/AndroidManifest.xml` → `com.google.android.gms.ads.APPLICATION_ID`
3. **Never tap your own live ads.** AdMob bans accounts for it. Add your phone as a test device in AdMob.
4. Add an `app-ads.txt` file at the root of your developer website (the one you list in Play Console). Your GitHub Pages site works for this. AdMob shows you the exact line to put in it.

How the game uses ads (already built in, and gentle on purpose): one interstitial every 3rd day after Day 3, and an optional "watch an ad" for ₱200 in coins once a day. Buying **Alisin ang ads** turns both off. Nothing shows in the browser version.

## Step 7. In-app products (Play Billing)

After your first build is uploaded (any testing track), go to **Play Console → Monetize → Products → In-app products**. Create these with **exactly** these IDs:

| Product ID | Type | Suggested price |
|---|---|---|
| `remove_ads` | One-time, non-consumable | ₱199 |
| `alkansya_5000` | Consumable | ₱299 |

You also need a **payments profile** (Play Console → Settings → Payments profile) to sell anything.

Note: purchases are checked on the phone, which is fine for a small game. If the game gets popular, add server-side receipt validation.

## Step 8. Store listing and policies

**Main store listing**
- App name: `Tindahan ni Lola` (max 30 characters)
- Short description (max 80), e.g.: *Bantayan ang sari-sari store ni Lola: tamang sukli, masayang suki!*
- Full description: what the game is, the 12-day Kabanata 1, the suki stories, and that it works offline.
- **App icon** 512×512 PNG, **feature graphic** 1024×500, and **at least 2 screenshots** (landscape). Starter versions are in `store-assets/`.
- Category: **Games → Simulation** (or Casual). Tags: *Cozy*, *Simulation*.

**App content** (Play Console → Policy → App content). All of these must be done before you can release:
- **Privacy policy URL**: required because the game has ads. A starter is in `store-assets/privacy-policy.html`. Host it on your GitHub Pages site.
- **Ads**: "Yes, my app contains ads."
- **Advertising ID**: declare that you use it (AdMob uses it).
- **Target audience**: choose **13 and over**. If you include under-13s, your app falls under Google's **Families policy**, which has stricter rules for ads and data. The game is fine for kids, but the policy work is much heavier, so start with 13+.
- **Content rating**: fill in the IARC questionnaire honestly (no violence; no real-money gambling; in-app purchases: yes). Expect "Everyone" / PEGI 3.
- **Data safety**: the game stores progress **only on the phone**. AdMob collects device/advertising identifiers and approximate location for ads, and Play Billing handles purchases. Google's AdMob data-disclosure page lists exactly what to tick.

## Step 9. Closed test: 12 testers, 14 days (personal accounts)

1. **Testing → Closed testing → Create track**, upload the `.aab`.
2. Add testers by creating a Google Group (easiest) and adding at least **12 people's Gmail addresses**. Use family, friends, classmates, or your Printella customers. Recruit **15 to 20** in case some drop out.
3. Each tester must **opt in** using the link and **install the app** from Play.
4. Keep at least 12 opted in for **14 consecutive days**. Ask them to actually play (a day or two of the game). Google checks engagement, and testers who install but never open the app can get your application rejected.
5. Upload 1 or 2 updates during the test based on their feedback. This also shows Google the app is actively being developed.
6. After 14 days: **Dashboard → Apply for production access** and answer the questions about your test.

## Step 10. Production release

1. **Production → Create new release**, upload the latest `.aab`, and write release notes in Tagalog/English.
2. Use a **staged rollout** (e.g. 20%) for the first release, then go to 100% after a few days without problems.
3. Google's first review usually takes a few days, sometimes up to 7.

## Updating the game later

Edit `game/`, push, and run the workflow again. Upload the new `.aab` to Production (or test it in closed testing first). Versions increase automatically.

## Deadlines to know

- New apps and updates must **target Android 16 (API 36) or higher** from **August 31, 2026**. This project targets API 37, so you're covered.
- Google raises this requirement every year (around August), so update Capacitor once a year (`npm i @capacitor/core@latest @capacitor/android@latest @capacitor/cli@latest`, then `npx cap sync`).

## Sources
- Google Play: [testing requirements for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
- Google Play: [target API level requirements](https://support.google.com/googleplay/android-developer/answer/11926878) · [Android developers: target SDK](https://developer.android.com/google/play/requirements/target-sdk)
- Capacitor: [deploying to Google Play](https://capacitorjs.com/docs/android/deploying-to-google-play) · Ionic: [Play Store deployment](https://ionicframework.com/docs/deployment/play-store)
