# Scrap Dome: App Store Build

This folder turns the Scrap Dome web game (in the folder above, ../) into an iPhone and iPad app with Capacitor. Everything runs offline inside the app, with phone vibration (haptics) on hits and wrecks. Developer Mode is left out of the app.

It is set up the same way as Wreck Rally's app, so either of the two ways below works.

## Way 1: Cloud Build With Codemagic (No Mac Needed)
The file ../codemagic.yaml builds the app, signs it and sends it to TestFlight.
1. In App Store Connect, create a new app: name Scrap Dome, bundle ID com.jakeysnakeystudios.scrapdome, SKU scrapdome.
2. Copy the app's Apple ID (App Information page) into APP_STORE_APPLE_ID in ../codemagic.yaml.
3. In Codemagic, add this repository and start the scrap-dome workflow. It uses the same App Store Connect key as Wreck Rally.

## Way 2: Build On A Mac
You need Xcode 16 or newer, Node.js 20 or newer and an Apple Developer Program membership. In Terminal, from this folder:

```
npm install
npm run ios
```

That copies the latest game into the app, sets up the iOS project and opens it in Xcode. Click App in the left sidebar, then Signing & Capabilities, and pick your team. Plug in your iPhone or iPad, pick it at the top and press Run. When it plays well: Product > Archive, then Distribute App > App Store Connect.

## App Store Connect
1. Paste the text from store/listing.md and upload the screenshots (store/screens, still to make).
2. Privacy: choose Data Not Collected and use the privacy policy link in the listing.
3. Pick the build and submit for review.

## Updating The Game Later
Change the game as usual (src/ then src/build.sh), then build again. The copy script always takes the latest index.html and assets.
