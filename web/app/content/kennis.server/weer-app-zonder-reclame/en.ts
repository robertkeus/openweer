import { translated } from "../article";
import { nl } from "./nl";
import { SOURCE_URLS } from "./sources";

export const en = translated(nl, {
  name: "Weather apps without ads",
  title: "Weather apps without ads: the free options compared",
  description:
    "Which weather apps are free and have no ads? Yr, Weawow, KNMI, KMI and OpenWeer compared, with what it costs to remove ads elsewhere and what we can’t do.",
  heading: "Which weather apps have no ads?",
  answer:
    "Yr and Weawow are free, have no ads and work all over the world. In the Netherlands and Belgium the national weather services have free apps without ads. OpenWeer covers those countries, Germany and the UK. The Met Office app shows ads unless you pay £7.99 a year. Please note: we make OpenWeer ourselves.",
  sections: [
    {
      heading: "Which apps are free and have no ads?",
      body: [
        "These five cost nothing and show no ads:",
        {
          table: {
            caption:
              "Free weather apps without ads. Checked on 1 January 2027.",
            head: ["App", "Covers", "Rain ahead"],
            rows: [
              ["KNMI", "The Netherlands", "2 hours"],
              ["KMI", "Belgium", "3 hours"],
              ["Yr", "Worldwide", "90 minutes"],
              ["Weawow", "Worldwide", "Depends on the weather source"],
              [
                "OpenWeer",
                "The Netherlands, Belgium, Germany and the UK (website)",
                "2 hours",
              ],
            ],
          },
        },
        "KNMI and KMI are the weather services of the Netherlands and Belgium. Yr is made by Norway’s broadcaster and weather service, and says that there may be less data outside Norway. Weawow receives donations. We make OpenWeer ourselves, with open source code.",
      ],
    },
    {
      heading: "What does it cost to remove the ads?",
      body: [
        "Happy with your app, and is it only the ads that bother you? You can often pay to remove them:",
        {
          table: {
            caption:
              "Price without ads according to the App Store and Weerplaza, on 1 January 2027.",
            head: ["App or site", "Price"],
            rows: [
              ["Buienradar (the Netherlands)", "€6.99 a year"],
              ["Buienalarm (the Netherlands)", "from €1.99"],
              ["Weerplaza (the Netherlands, website only)", "€3.49 a year"],
              ["WetterOnline (Germany)", "€9.99 a year"],
              ["Met Office (United Kingdom)", "£7.99 a year"],
            ],
          },
        },
        "The German app WarnWetter has no ads. Its warnings are free. The rain radar is part of the full version, which you pay for once: €2.49.",
      ],
    },
    {
      heading: "Which app suits you?",
      body: [
        {
          list: [
            "**You also want official warnings:** in the Netherlands or Belgium, take the KNMI or KMI app. Those weather services issue the warnings themselves.",
            "**You travel a lot:** take Yr or Weawow. They work everywhere.",
            "**You want to know quickly how long it stays dry,** across the border too: try the [OpenRainRadar map](/).",
            "**You want as many maps as possible:** in the Netherlands, take Buienradar and pay to remove the ads. That app looks up to 48 hours ahead and also has maps for thunderstorms, snow and pollen.",
          ],
        },
      ],
    },
    {
      heading: "What can’t OpenWeer do?",
      body: [
        "We make one of the apps on this page. Others are better at this:",
        {
          list: [
            "**Warning you of dangerous weather.** We don’t do that. For the Netherlands, follow [code yellow, orange and red](/kennis/code-geel-oranje-rood).",
            "**Showing thunderstorms.** You see rain on our map, not lightning.",
            "**Looking far ahead.** We stop at eight days. KNMI and KMI show fourteen.",
            "**Having proved itself.** OpenWeer is young and has only a few reviews so far.",
          ],
        },
      ],
    },
    {
      heading: "Does no ads also mean no tracking?",
      body: [
        "No. An app without ads can still collect data. In Google Play every maker fills this in themselves:",
        {
          list: [
            "**Weawow** collects and shares nothing.",
            "**KNMI** shares nothing with others, but may collect data.",
            "**KMI and Yr** may share some data with others.",
            "**OpenWeer** has no statistics or tracking software. If you search for a place, what you type goes to OpenStreetMap’s search service. Our [privacy policy](/privacy) says more.",
          ],
        },
      ],
    },
    {
      heading: "How did we compare?",
      body: [
        "On 1 January 2027 we read the makers’ own pages, the App Store and Google Play. An app counts as “without ads” if Google Play doesn’t mention any. We did not measure which app predicts the weather best. Prices can change and differ by country.",
      ],
    },
  ],
  questions: [
    {
      question: "Does the radar in the KNMI app look ahead?",
      answer:
        "Yes, since 20 May 2026. You see the rain of the past two hours and the forecast for the next two. Before that, KNMI was only allowed to show what had already fallen.",
    },
    {
      question: "Is a free app less accurate than Buienradar?",
      answer:
        "We haven’t measured that. Most Dutch rain radars start from the same KNMI measurements. Every forecast quickly becomes less certain after half an hour, ours included.",
    },
    {
      question: "Can I use a rain radar without an app?",
      answer:
        "Yes. OpenRainRadar works in your browser, without ads, an account or cookies. The Belgian KMI also has a radar on its website.",
    },
  ],
  sources: [
    { label: "KNMI: about the KNMI app (Dutch)", url: SOURCE_URLS.knmi },
    { label: "KMI: the KMI weather app (Dutch)", url: SOURCE_URLS.kmi },
    { label: "Google Play: Yr", url: SOURCE_URLS.yr },
    { label: "Google Play: Weawow", url: SOURCE_URLS.weawow },
    { label: "App Store: Buienradar (Dutch)", url: SOURCE_URLS.buienradar },
    { label: "App Store: Buienalarm (Dutch)", url: SOURCE_URLS.buienalarm },
    { label: "Weerplaza: subscribe (Dutch)", url: SOURCE_URLS.weerplaza },
    {
      label: "App Store: WetterOnline (German)",
      url: SOURCE_URLS.wetteronline,
    },
    { label: "App Store: Met Office", url: SOURCE_URLS.metOffice },
    { label: "App Store: WarnWetter (German)", url: SOURCE_URLS.warnwetter },
  ],
});
