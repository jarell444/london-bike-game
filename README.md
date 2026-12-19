# Sodden Green

Ride an e-bike through rainy London, deliver food and take calls from Leroy. The game runs offline in landscape on Android 8 or newer. See [AGENTS.md](AGENTS.md) for project conventions.

Install the APK from [GitHub prereleases](https://github.com/jarell444/london-bike-game/releases). Remove the old debug alpha once, which erases its data. Install later signed updates over Beta 1. Settings offers JSON progress backups through the Android document picker.

## Build and release

Use Node 22, JDK 17, Gradle 8.7, Android SDK 34 and Build Tools 34.0.0. Set ANDROID_HOME and JAVA_HOME.

```sh
node --test
npm run build:android
gradle --no-daemon :app:assembleRelease
bash scripts/sign-release.sh sodden-green-v2.0-beta.1.apk
```

For local signing, set SG_STORE to the private PKCS12 path and SG_PASSWORD_FILE to its private password file. Store separate secure backups. The script checks signature, pinned certificate, alignment and embedded game. A debug build cannot update a release.

For automatic prereleases, set repository Actions secrets SG_KEYSTORE_BASE64 (base64 contents of the existing PKCS12) and SG_KEYSTORE_PASSWORD (password alone). Push a matching v-prefixed tag. Without both secrets Actions builds only. In that case publish the locally verified APK with gh release create using --verify-tag and --prerelease. Verify the uploaded asset before distributing.

## Android updates

Settings → Game updates → Check looks for published Android builds on GitHub, including betas. Beta 4 also offers optional startup checks. A green dot flags an available update and downloads require a tap. Checking needs internet access and a publicly accessible release feed. Play and save backups work offline. After downloading a verified APK, tap Install and approve Android’s installer. If Android asks for permission to install from this source, return and tap Install again. You can revoke that permission afterwards.

## Checkpoints

From Beta 5, the Android app keeps a second copy of your checkpoint in private app storage and checks both copies on launch. Continue Game shows your balance and last completed story mission. Live jobs can restart. Export a backup before updating from older builds or uninstalling. Uninstalling or clearing app data can remove both copies.

## Beta 6

From Beta 7, choose Mission Select in the pause menu to replay completed chapters. Exit returns to your main checkpoint. Stats tracks rides from Beta 6 onwards. Once you finish Wrong End of Town, open the map and tap a green pin for paid work at Leroy’s desk or the Cluck Off counter.

## Beta 7

Police send two cars at one star, two cars and a TSG van at two stars, and three cars and a TSG van at three stars. Break sight for 20, 30 or 40 seconds respectively. Cool Head speeds up that countdown by 50%. Officers can pursue on foot. Changing clothes at the garage clears heat.

Pause to replay a completed mission. Finishing or exiting a replay returns you to your original game.
