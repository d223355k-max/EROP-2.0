# EROP Android — 2.6.4.10-alpha

Installable Android wrapper for the currently published EROP portal:
https://d223355k-max.github.io/EROP-2.0/

- Minimum Android: 6.0 (API 23).
- Target SDK: 35; compile SDK: 36.
- Android Gradle Plugin: 9.4.1; Gradle: 9.6.0; JDK: 17.
- Uses an accelerated WebView, JavaScript and DOM storage for the portal.
- Includes system-bar insets, offline retry, WebView renderer recovery and Android back navigation.
- Blocks cleartext traffic, mixed content, local file/content access and third-party cookies; Safe Browsing is enabled.
- External links are opened by Android.
- The APK is a debug-signed installable demo build. Its temporary CI signing key is not suitable for Play Store distribution or future signed updates.
- The website remains hosted remotely, so internet access is required. The HTML/CSS/JS source on the main branch is not modified.

Build: gradle --no-daemon :app:assembleDebug
