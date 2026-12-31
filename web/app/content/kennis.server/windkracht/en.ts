import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Wind force",
  title: "Wind force and the Beaufort scale in km per hour",
  description:
    "How many kilometres per hour is force 5 or 8? The Beaufort scale with speeds, what you notice of it outside, and the difference between wind and gusts.",
  heading: "What does wind force 1 to 12 mean?",
  answer:
    "Wind force says how hard the wind blows on the Beaufort scale, from 0 (calm) to 12 (hurricane force). Force 5 is 29 to 38 kilometres per hour: you clearly notice it on a bike. In the Netherlands, a storm (storm) starts at force 9, which is 75 kilometres per hour or more.",
  sections: [
    {
      heading: "How many kilometres per hour is each wind force?",
      body: [
        {
          table: {
            caption:
              "The Beaufort scale. Source: KNMI, the Dutch weather institute.",
            head: ["Force", "Name", "Km per hour", "What you notice"],
            rows: [
              ["0", "calm", "0-1", "smoke rises straight up"],
              ["1", "light air", "1-5", "smoke shows where the wind is from"],
              ["2", "light breeze", "6-11", "you feel wind on your face"],
              ["3", "gentle breeze", "12-19", "dust blows up"],
              ["4", "moderate breeze", "20-28", "your hair gets messy"],
              ["5", "fresh breeze", "29-38", "wheelie bins blow over"],
              ["6", "strong breeze", "39-49", "an umbrella is hard to hold"],
              ["7", "near gale", "50-61", "cycling is hard"],
              ["8", "gale", "62-74", "moving forward is very hard"],
              ["9", "strong gale", "75-88", "roof tiles blow off"],
              ["10", "storm", "89-102", "adults are blown over"],
              ["11", "violent storm", "103-117", "major damage to woods"],
              ["12", "hurricane force", "more than 117", "devastation"],
            ],
          },
        },
      ],
    },
    {
      heading: "What is the difference between wind and gusts?",
      body: [
        "Wind force is an average over ten minutes. A **gust** is a short burst and can be much stronger. KNMI speaks of gusts from 50 kilometres per hour and of very severe gusts above 100.",
        "For damage and accidents, the gusts matter most. That is why the [KNMI warnings](/kennis/code-geel-oranje-rood) are about gusts and not about wind force.",
      ],
    },
    {
      heading: "When is it a storm?",
      body: [
        "In the Netherlands, at force 9 or more, when the average over a whole hour is that high. Force 10 is called a severe storm (zware storm). The last one on KNMI’s list was on 27 November 2024: storm Conall, with force 10 and gusts of up to 130 kilometres per hour on the island of Vlieland.",
        "During storm Poly, on 5 July 2023, IJmuiden reached force 11 and gusts of 148 kilometres per hour.",
      ],
    },
    {
      heading: "Why is it windier by the sea?",
      body: [
        "Over water, little slows the wind down. Over land, trees, houses and hills do. So on the coast it is often one or two wind forces stronger than further inland. For an event by the sea, such as [Concert at Sea](/evenement/concert-at-sea), it is wise to check the wind as well.",
      ],
    },
  ],
  questions: [
    {
      question: "How many km per hour is force 6?",
      answer:
        "Force 6 is 39 to 49 kilometres per hour. It is called a strong breeze. Holding an umbrella then takes some effort.",
    },
    {
      question: "Can you cycle in force 7?",
      answer:
        "You can, but it is hard: force 7 is 50 to 61 kilometres per hour. Watch out for gusts from the side, for example when you come out from behind a building or a lorry.",
    },
    {
      question: "How do you convert metres per second to kilometres per hour?",
      answer:
        "Multiply by 3.6. So a wind of 10 metres per second is 36 kilometres per hour, and that is force 5.",
    },
  ],
  sources: [
    {
      label: "KNMI: the Beaufort wind scale (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/windschaal-van-beaufort",
    },
    {
      label: "KNMI: warnings for gusts (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/windstoten",
    },
    {
      label: "KNMI: list of severe storms (Dutch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/zwarestormen",
    },
  ],
});
