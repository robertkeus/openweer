#!/usr/bin/env bash
# Takes the captures for the Google Play artwork, in Dutch and English, into design/store/play-*.png.
# Needs a running emulator of 1080 x 2424 (Pixel 9), set to Dutch for "nl" and to English for "en", fixtures/server.py, and the debug app:
#   ./gradlew installDebug -PapiBase=http://10.0.2.2:8099
# Then: fixtures/capture.sh [serial], and design/store/export-play.sh to render the artwork.
# For another country: FIXTURE_PLACE="Berlin,52.52,13.405" for this script and for the server, SUFFIX=de for the
# file names (play-main-de.png), and ONLY for the language of the app.
set -euo pipefail
cd "$(dirname "$0")"
store=../../design/store app=nl.openweer.app
adb() { command "${ADB:-adb}" ${SERIAL:+-s "$SERIAL"} "$@"; }
SERIAL=${1:-}
IFS=, read -r city lat lon <<<"${FIXTURE_PLACE:-Amsterdam,52.3676,4.9041}"

shot() { sleep "${2:-1.2}"; adb exec-out screencap -p > "$store/play-$1.png"; }

# Taps the first thing on screen that is called $1.
tap() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null
  read -r x y < <(adb exec-out cat /sdcard/ui.xml | python3 -c '
import re, sys
nodes = re.findall(r"<node [^>]*>", sys.stdin.read())
get = lambda node, key: re.search(key + r"=\"([^\"]*)\"", node).group(1)
hit = next(n for n in nodes if sys.argv[1] in (get(n, "text"), get(n, "content-desc")) or get(n, "content-desc").startswith(sys.argv[1] + ","))
a, b, c, d = map(int, re.findall(r"\d+", get(hit, "bounds")))
print((a + c) // 2, (b + d) // 2)' "$1")
  adb shell input tap "$x" "$y"
  sleep 0.8
}

# A clean status bar, with the real time: the app shows it too.
demo() { adb shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null; }
tidy() {
  adb shell settings put global sysui_demo_allowed 1
  demo enter
  demo clock -e hhmm "$(adb shell date +%H%M)"
  demo battery -e level 100 -e plugged false
  demo network -e wifi show -e level 4 -e fully true -e mobile hide
  demo notifications -e visible false
}

# The place, onboarded, in language $1, with what $2 adds. Without a location, or the app would go there.
start() {
  adb shell cmd statusbar collapse
  adb shell am force-stop $app
  adb shell pm revoke $app android.permission.ACCESS_COARSE_LOCATION
  adb shell settings put system time_12_24 24
  adb shell "run-as $app sh -c 'mkdir -p shared_prefs && cat > shared_prefs/openweer.xml'" <<XML
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map><boolean name="onboarded" value="true" /><string name="language">$1</string><string name="place">{&quot;name&quot;:&quot;$city&quot;,&quot;at&quot;:{&quot;lat&quot;:$lat,&quot;lon&quot;:$lon}}</string>${2:-}</map>
XML
  adb shell am start -W -n $app/.MainActivity >/dev/null
  tidy
  sleep "${3:-7}" # the map fetches its labels
}

phone() {
  local lang=$1 days=$2 ask=$3 question=$4 more=$5 name=${SUFFIX:-$1}
  adb shell cmd uimode night no >/dev/null
  start "$lang"
  shot "main-$name"
  adb shell input swipe 385 2050 638 2050 700
  shot "ahead-$name" 4 # the other radar images load now
  tap "$days"; shot "days-$name"; adb shell input keyevent BACK; sleep 1
  tap "$ask"; tap "$question"; shot "ask-$name" 3.5
  # A favourite makes the alert come by itself, as soon as the app opens.
  start "$lang" "<boolean name=\"alertsOn\" value=\"true\" /><string name=\"favorites\">[{&quot;place&quot;:{&quot;name&quot;:&quot;$city&quot;,&quot;at&quot;:{&quot;lat&quot;:$lat,&quot;lon&quot;:$lon}},&quot;id&quot;:&quot;1&quot;}]</string>"
  demo exit
  adb shell cmd statusbar expand-notifications; sleep 1.5
  tap "$more" 2>/dev/null || true # a lone alert is already open
  adb exec-out screencap -p > /tmp/openweer-shade.png
  adb shell cmd statusbar collapse
  crop "$name"
  adb shell cmd uimode night yes >/dev/null
  start "$lang"
  shot "dark-$name"
  adb shell cmd uimode night no >/dev/null
}

# Cuts the alert out of the notification shade: the first light card on the darker shade.
crop() {
  uv run --project ../../api --frozen python - "$store/play-alert-$1.png" <<'PY'
import sys
from PIL import Image

shade = Image.open("/tmp/openweer-shade.png").convert("RGB")
column = [sum(shade.getpixel((120, y))) for y in range(shade.height)]
card = shade.getpixel((120, next(y for y in range(560, shade.height) if column[y] > 690)))
rows = [y for y in range(560, shade.height) if shade.getpixel((120, y)) == card]
top = rows[0]
bottom = next(y for y in rows if y + 1 not in set(rows) and y - top > 400)
shade.crop((42, top, 1038, bottom + 1)).resize((996, 682)).save(sys.argv[1])
PY
}

tablet() {
  local lang=$1 ask=$2 question=$3 name=${SUFFIX:-$1}
  start "$lang" "" 12
  shot "tab-main-$name"
  adb shell input swipe 420 1390 1001 1390 700
  shot "tab-ahead-$name" 4
  tap "$ask"; tap "$question"; shot "tab-ask-$name" 3.5
}

# ONLY="phone-nl tablet-en" takes just those.
wants() { [[ -z ${ONLY:-} || " $ONLY " == *" $1 "* ]]; }
if wants phone-nl; then phone nl "Komende dagen" "Vraag het" "Kan ik nu fietsen?" "Uitvouwen"; fi
if wants phone-en; then phone en "Coming days" "Ask" "Can I cycle now?" "Expand"; fi
if wants tablet-nl || wants tablet-en; then
  trap 'adb shell wm size reset; adb shell wm density reset' EXIT
  adb shell wm size 2560x1600; adb shell wm density 320; sleep 3
  if wants tablet-nl; then tablet nl "Vraag het" "Kan ik nu fietsen?"; fi
  if wants tablet-en; then tablet en "Ask" "Can I cycle now?"; fi
fi
demo exit
