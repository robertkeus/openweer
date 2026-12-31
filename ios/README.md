# OpenWeer iOS

Native iPhone app for [openweer.nl](https://openweer.nl). SwiftUI, iOS 17+, MapLibre Native.

## Design

The design lives in [`../design`](../design). The answer comes first ("Droog tot 14:45."), the map proves it, the timeline lets you check it. Blue is only rain, red is only now and your place, the rest is ink on paper.

| What | Where |
|------|-------|
| Colours, type, mark | `Core/Theme`, `Resources/Assets.xcassets/Colors` |
| Rain classes, the sentences, cells | `Core/Rain` |
| Radar tiles redrawn as cells | `Core/Rain/RadarCells.swift`, hooked into MapLibre by `Main/MapView/RadarTileRecolorer.swift` |
| Basemap styles | `Resources/basemap-light.json`, `basemap-dark.json` |
| Outlines for the welcome screen and widgets | `Core/Map`, `Resources/outline.json` (from `../design/map`) |
| Text | Dutch in the code as `L("…")`, English in `Resources/Localizable.xcstrings` |

## Build

The Xcode project is generated from `project.yml` with [XcodeGen](https://github.com/yonaskolb/XcodeGen).

```sh
brew install xcodegen
cd ios
xcodegen generate
open OpenWeer.xcodeproj
```

Then in Xcode: pick a simulator (iPhone 17), ⌘R.

## Layout

```
ios/
  project.yml                    # XcodeGen config (do not edit OpenWeer.xcodeproj by hand)
  OpenWeer/
    App/                         # @main, AppDelegate, RootView
    Onboarding/                  # 3-screen flow
    Main/                        # Answer, map, timeline, days, ask, search, favourites, settings
    Core/                        # Rain, Map, Theme, Text, Network, Models, Location, Push, State
    Resources/                   # Asset catalog, Localizable.xcstrings, fonts
  OpenWeerWidgets/               # Home and lock screen widgets, Live Activity
  OpenWeerTests/                 # Unit tests
  OpenWeerUITests/               # Walks every screen, with screenshots
```

## API base URL

`OPENWEER_API_BASE` is set per build configuration in [project.yml](project.yml) and substituted into `Info.plist` at build time:

| Configuration | URL                       |
|---------------|---------------------------|
| Debug         | `https://openweer.nl`     |
| Release       | `https://openweer.nl`     |

Build against another API without touching the project: `xcodebuild … OPENWEER_API_BASE=http://127.0.0.1:8000`.

Verify the baked URL after a build:

```sh
plutil -extract OPENWEER_API_BASE raw \
  ./build/Build/Products/Release-iphonesimulator/OpenWeer.app/Info.plist
# → https://openweer.nl
```

ATS is `NSAllowsArbitraryLoads = false` in both configs. `NSAllowsLocalNetworking = true` permits HTTP to `localhost`/`*.local` (used by the Debug build) but cannot be used for arbitrary internet hosts.

## Fonts

Archivo and Geist Mono are bundled from `OpenWeer/Resources/Fonts` in the app and the widgets, both under the SIL Open Font License (`OFL.txt`). Running text is the system font. Everything scales with Dynamic Type.

## Push notifications

Configured against the `nl.openweer.app` bundle ID. Push backend lives in `/api` (see milestone 8). To enable in development, sign with a team that has the **Push Notifications** capability enabled.

## Tests

```sh
xcodebuild -project OpenWeer.xcodeproj \
  -scheme OpenWeer \
  -destination 'platform=iOS Simulator,name=iPhone 17' \
  test
```

`FixtureSweep` checks dry, slow, silent and broken weather, and that the Live Activity comes and goes. It needs [`../android/fixtures/server.py`](../android/fixtures/server.py), an app built with `OPENWEER_API_BASE=http://localhost:8099`, and `TEST_RUNNER_FIXTURES=http://localhost:8099` in the environment; without that it is skipped.

## License

MIT (code). Weather data, attribution required: KNMI and DWD, CC-BY-4.0; UK radar and rain forecast © Met Office, CC BY-SA 4.0.
