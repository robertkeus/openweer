# OpenWeer Android

Native Android app for [openweer.nl](https://openweer.nl). Kotlin, Jetpack Compose, MapLibre Native. Android 8 and up, phones and tablets.

## Design

The design lives in [`../design`](../design), in the `android-*` files. The answer comes first ("Droog tot 14:45."), the map proves it, the timeline lets you check it. Blue is only rain, red is only now and your place, the rest is ink on paper.

| What | Where |
|------|-------|
| Colours, light and dark | `theme/Palette.kt` |
| Type, buttons, menus, dialogs | `ui/parts` |
| Rain classes and the sentences | `rain/RainClass.kt`, `rain/RainAnswer.kt` |
| Radar tiles redrawn as cells | `rain/RadarCells.kt`, hooked into the map by `ui/map/RadarTiles.kt` |
| Columns, outlines and widgets | `draw`, on Android's own canvas, so app, widgets and notifications share them |
| Basemap styles and outlines | `app/src/main/assets`, the same files as the iPhone app |
| Texts | In the code: `tr("Nederlands", "English")`, so neither can be forgotten. `res/values` only holds what Android itself shows |

There is no Material library: the design has its own controls, and Compose Foundation is enough for those.

## Build

You need JDK 17 and the Android SDK. Gradle fetches the rest.

```sh
./gradlew installDebug                                  # against https://openweer.nl
./gradlew lintRelease testDebugUnitTest                 # what CI checks
```

### With weather that is always the same

`fixtures/server.py` stands in for openweer.nl, with a shower that reaches Amsterdam in 25 minutes. It can also be dry, slow, silent or broken; see the top of the file.

```sh
uv run --project ../api python fixtures/server.py
./gradlew installDebug -PapiBase=http://10.0.2.2:8099   # 10.0.2.2 is your computer, seen from the emulator
adb shell am start -n nl.openweer.app/.WidgetPictures   # draws every widget to Android/data/nl.openweer.app/files/widgets
```

The previews in Android's widget picker (`res/drawable*-nodpi/preview_*.webp`) come from that last command.

With that server and an emulator running, `fixtures/capture.sh` takes the app captures for the store images.

## Rain alerts

The phone checks its favourites itself (`background/Refresh.kt`, `alerts/RainWatch.kt`). There is no push service, so no token and no favourites on a server. One alarm at a time wakes the app about every quarter of an hour, or sooner when an alert is due, also when the phone lies still. An expedited job then does the work: in deep sleep Android closes the network to everything else. The same run keeps the widgets up to date. Android may hold alarms back for apps that are hardly ever opened, or when someone restricts battery use.

## Privacy

- Only an approximate location, and only when allowed. The map library asks for more; the manifest removes that.
- Every position that leaves the phone is rounded to about a kilometre (`Coordinate.rounded`).
- Favourites and settings stay on the phone and out of cloud backups.

## Release

1. Raise `versionCode` (and `versionName`) in `app/build.gradle.kts`.
2. Put the upload key in `../secrets/android/` (ignored by git): `upload.jks`, and `signing.properties` with `storeFile`, `storePassword`, `keyAlias` and `keyPassword`. Elsewhere: `-Psigning=/path/to/signing.properties`.
3. `./gradlew bundleRelease` writes `app/build/outputs/bundle/release/app-release.aab`. Upload it in the [Play Console](https://play.google.com/console).

Store texts and images are in [`../fastlane/metadata/android`](../fastlane/metadata/android); the images are rendered from the design by [`../design/store/export-play.sh`](../design/store/export-play.sh). Google signs the app people install (Play App Signing), so a lost upload key can be replaced.

After changing a library, refresh the lockfile that security scanners read:

```sh
./gradlew :app:dependencies --configuration releaseRuntimeClasspath --write-locks
```

## License

MIT (code). Weather data, attribution required: KNMI and DWD, CC-BY-4.0; UK radar and rain forecast © Met Office, CC BY-SA 4.0. Fonts: SIL Open Font License, see `app/src/main/assets/OFL.txt`. Icons: IBM Carbon, Apache-2.0.
