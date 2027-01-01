/** Where the facts come from, all read on 1 January 2027. */
export const SOURCE_URLS = {
  knmi: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-app",
  kmi: "https://www.meteo.be/nl/diensten-v2/producten-diensten/aanbod/kmi-weer-app",
  yr: "https://play.google.com/store/apps/details?id=no.nrk.yr",
  weawow: "https://play.google.com/store/apps/details?id=com.weawow",
  buienradar: "https://apps.apple.com/nl/app/buienradar/id621542526",
  buienalarm:
    "https://apps.apple.com/nl/app/buienalarm-weer-regenradar/id598509141",
  weerplaza: "https://www.weerplaza.nl/abonneren/",
  wetteronline: "https://apps.apple.com/de/app/wetteronline/id545993260",
  metOffice:
    "https://apps.apple.com/gb/app/met-office-weather-forecast/id1068146838",
  warnwetter: "https://apps.apple.com/de/app/dwd-warnwetter/id986420993",
} as const;
