# OpenWeer design

The Elyx source of the OpenWeer redesign: web, iPhone and Android. Open this folder in Elyx, or render a file with `elyx render <file> -o out.png`.

## The idea

- **The answer first.** Every screen opens with one sentence: "Droog tot 14:45." On a phone it is one line, and the map gets more than half of the screen. The map proves it, the timeline lets you check it. Scrub, and the sentence rewrites itself.
- **Rood, wit, blauw.** Blue is rain and nothing else. Red is now, and your place in it. The rest is ink on white.
- **Rain is a cell.** The radar is a raster, so it is drawn as one. The same cells stack into the timeline, lie sideways in the hour list, and make up the mark.
- **One ramp.** Six classes of one blue (0,1 / 0,5 / 1 / 2 / 5 / 10 mm/u) replace the blue-yellow-red-purple scale. In dark the ramp flips, so heavy rain is the brightest thing on the map.

The API still serves radar tiles in its original colours. The web app (`web/app/lib/radar-tiles.ts`) and both phone apps redraw them as cells on the device, each in the colours of the current theme.

Android keeps the same words, order and measures. Its own are the back arrow instead of a close button, 48px touch targets, square menus, an approximate location, and rain alerts that the phone works out by itself.

## Files

| Folder | What |
| --- | --- |
| `tokens/` | Colours (light and dark), type, grid, the dark rain ramp for store artwork |
| `components/` | `parts` (type styles, mark, buttons, nav, footer), `phone` (the radar on every phone: answer, moment, player, two doors), `map`, `timeline`, `ios`, `android` |
| `screens/web-*` | Home, location, events, event, legal, states, dark, phone |
| `screens/ios-*` | App, dark, widgets with lock screen, Live Activity and icon |
| `screens/android-*` | App with its states, dark, tablet, widgets with alerts, home screen and launcher icon |
| `screens/store-*`, `store/` | App Store screenshots, header and search results image, with the app captures they hold; `store/export.sh` renders them into `fastlane/` |
| `screens/store-play*`, `store/export-play.sh` | Google Play screenshots for phone and tablet, icon and feature graphic. The app captures are `store/play-*.png`; the script renders everything into `fastlane/metadata/android/` |
| `screens/store-german*`, `store-french*`, `store-belgian*` | The same artwork for Germany and Belgium: other words, and captures of Berlin, Brussels and Antwerp (`store/*-de.png`, `*-fr.png`, `*-be.png`) |
| `map/` | One black SVG per map layer, tinted by tokens |

All weather, dates and radar frames are sample content, set on one invented moment: Tuesday 20 July 2027, 14:20. The shower is simulated; every chart and rain total is computed from the same field.
The map credit names OpenStreetMap because the live map uses it; the outlines drawn here are Natural Earth.

## Credits

Outlines: Natural Earth (public domain). Icons: IBM Carbon (Apache-2.0). Fonts: Archivo and Geist Mono (SIL OFL 1.1, see `fonts/OFL.txt`), Inter.
