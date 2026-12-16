# London Bike Ride Test • v13

Private Android test build of the two-block London bike prototype. The launcher label is **London Bike Ride Test**, and the application ID is `game.londonbike.ridetest`. The game opens in either landscape orientation. Tap **Start Game** to ride out of Sodden Green. Steer with the left pad and use the right action button with your other thumb. Settings saves touch opacity on this device.

## Install the test APK

Use Android 8.0 or newer with a current Android System WebView. Download the APK to the phone, open it in Files, and allow that app to install unknown apps if Android asks. Tap **Install**, then **Open**. You can disable the installer permission afterwards.

With Android platform tools and an authorized device connected over USB:

```sh
adb install -r london-bike-v13-debug.apk
adb shell am start -n game.londonbike.ridetest/.RideActivity
```

An update must use the same signing key. A build from a fresh workstation or a fresh Actions runner gets its own debug certificate. Android requires uninstalling the old copy before installing a differently signed build, which clears saved Settings.

## Build

Use JDK 17, Gradle 8.7, Android Gradle Plugin 8.5.2, Android SDK Platform 34 and Build Tools 34.0.0. Set `JAVA_HOME` and `ANDROID_HOME` to your JDK and SDK directories. Install the SDK command-line tools and put their bin directory on PATH. Install the official Gradle 8.7 binary distribution and put its bin directory on PATH. Its published SHA-256 is `544c35d6bd849ae8a5ed0bcea39ba677dc40f49df7d1835561582da2009b961d`.

```sh
sdkmanager 'platforms;android-34' 'build-tools;34.0.0' 'platform-tools'
gradle --no-daemon :app:assembleDebug
```

The APK is `app/build/outputs/apk/debug/app-debug.apk`. Gradle creates a local debug key automatically. First-time dependency downloads require a connection. The installed game runs offline. In a private GitHub repository with Actions enabled, the **Build test APK** workflow can be run manually to produce a downloadable artifact.

## Source and checks

The playable source is `app/src/main/assets/game.html`. Its SHA-256 is `a78025e3166559f1f0c01736bc50a7c780949275ee89d9469f12320ec3f6c597`, matching the shipped v13 HTML. The original reusable textures and artwork are in `game-source/`. The Android activity loads the embedded document into a WebView with a stable local-storage origin. It blocks outbound requests, external navigation and access to device files. The manifest requests zero permissions.

To check a built package from the project root:

```sh
APK=app/build/outputs/apk/debug/app-debug.apk
"$ANDROID_HOME/build-tools/34.0.0/apksigner" verify --verbose "$APK"
"$ANDROID_HOME/build-tools/34.0.0/zipalign" -c 4 "$APK"
unzip -p "$APK" assets/game.html | sha256sum
```
