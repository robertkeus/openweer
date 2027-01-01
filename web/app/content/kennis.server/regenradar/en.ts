import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Rain radar",
  title: "How does a rain radar work and how reliable is it?",
  description:
    "A rain radar measures every five minutes where it is raining and moves the showers ahead. Read how far you can trust the forecast, and when you can’t.",
  heading: "How reliable is a rain radar?",
  answer:
    "The radar shows well where it is raining now. The forecast is most reliable for the first half hour and quickly becomes less certain after that. With a large, steady area of rain you can look about two hours ahead. With scattered summer showers sometimes not even half an hour, because they form and vanish on the way.",
  sections: [
    {
      heading: "How does a rain radar work?",
      body: [
        "A radar sends out radio waves. Raindrops, snow and hail bounce some of them back. The time until the echo gives the distance, its strength how hard it is raining.",
        "KNMI, the Dutch weather institute, has two of these radars, in Den Helder and in Herwijnen, and also uses three Belgian and three German ones. Together they give a picture of the whole of the Netherlands every five minutes, with a value for each square kilometre. OpenRainRadar uses those images.",
      ],
    },
    {
      heading: "How is the forecast for the next two hours made?",
      body: [
        "The computer compares the latest images, sees which way the showers are heading and moves them on in the same direction. This is called a nowcast. So the method knows where a shower is going, but not whether it will grow or fade on the way.",
      ],
    },
    {
      heading: "How far ahead can you trust the radar?",
      body: [
        "In 2020, researchers from KNMI and elsewhere looked at more than 1,500 spells of rain in the Netherlands. They measured how long it took before the forecast no longer resembled what really happened:",
        {
          table: {
            caption:
              "How long a nowcast stayed useful, for the best of the four methods tested. Source: Imhoff et al., 2020.",
            head: ["Rain lasted", "Useful up to about"],
            rows: [
              ["1 hour", "25 minutes ahead"],
              ["3 hours", "40 minutes ahead"],
              ["6 hours", "56 minutes ahead"],
              ["24 hours", "116 minutes ahead"],
            ],
          },
        },
        "In winter the errors were three times smaller than with showers in summer. This study was not about the forecast on OpenRainRadar itself. It does show what you can expect from this technique.",
      ],
    },
    {
      heading: "When is the radar wrong?",
      body: [
        {
          list: [
            "**Behind a heavy shower.** It weakens the signal, so the rain behind it looks lighter.",
            "**With low cloud and drizzle.** Far from the radar, the beam passes over it.",
            "**With echoes that aren’t rain,** such as birds, wind turbines or the sea. KNMI filters most of them out.",
            "**With rain that doesn’t reach the ground.** In dry air, drops evaporate on the way down.",
          ],
        },
      ],
    },
    {
      heading: "When is it better not to use OpenRainRadar?",
      body: [
        "OpenRainRadar is made for questions like: can I get home dry now? It isn’t suited to these things:",
        {
          list: [
            "**Your safety in dangerous weather.** Follow the [KNMI warnings](/kennis/code-geel-oranje-rood) and the emergency services.",
            "**Sailing, flying or working at height.** There are separate forecasts for those.",
            "**A date a few weeks away.** We give no forecast beyond eight days, because it isn’t reliable.",
            "**Slippery roads or thunder.** You can’t see those on this radar.",
          ],
        },
      ],
    },
  ],
  questions: [
    {
      question: "Why is it raining while the radar says it is dry?",
      answer:
        "Usually it is light drizzle from low clouds that the radar beam passes over. A shower may also have formed after the latest image. That image is always a few minutes old.",
    },
    {
      question: "Why do rain radars differ from each other?",
      answer:
        "Most Dutch radars use the same measurements from KNMI. The difference is in the forecast, the colours and the lower limit: one site also shows very light rain, another doesn’t.",
    },
    {
      question: "How much is 1 millimetre of rain?",
      answer:
        "One millimetre of rain is a litre of water on a square metre. At 1 millimetre in an hour you slowly get wet. From 25 millimetres in an hour, KNMI calls it a cloudburst.",
    },
  ],
  sources: [
    {
      label: "KNMI: showers now even easier to follow (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/regenbuien-nu-nog-beter-te-volgen",
    },
    {
      label: "Imhoff et al. (2020): study of nowcasting for 1,533 events",
      url: "https://www.knmi.nl/kennis-en-datacentrum/publicatie/spatial-and-temporal-evaluation-of-radar-rainfall-nowcasting-techniques-on-1-533-events",
    },
    {
      label: "KNMI: extreme rainfall (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/extreme-neerslag",
    },
  ],
});
