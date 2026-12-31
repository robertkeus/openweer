import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Heatwave",
  title: "When is it a heatwave in the Netherlands? All years",
  description:
    "In the Netherlands a heatwave is at least five days of 25 degrees or more in De Bilt, three of them 30 or more. All heatwaves since 1901 and what to do.",
  heading: "When is it a heatwave?",
  answer:
    "In the Netherlands it is a heatwave when De Bilt, in the centre of the country, has at least five days in a row of 25 degrees or more, with at least three of them reaching 30 degrees. There have been forty since 1901. The last one ran from 18 to 29 June 2026.",
  sections: [
    {
      heading: "Why does only De Bilt count?",
      body: [
        "KNMI, the Dutch weather institute, uses one fixed weather station so that years can be compared fairly. That means it can be 30 degrees for a week in the southern province of Limburg without a national heatwave. People then often speak of a regional heatwave.",
        "A **summer day** (zomerse dag) is a day of 25 degrees or more, a **tropical day** (tropische dag) a day of 30 degrees or more. So a heatwave is at least five summer days in a row that include three tropical days.",
      ],
    },
    {
      heading: "Which heatwaves has the Netherlands had?",
      body: [
        "Of the forty official heatwaves since 1901, seventeen were in 2001 or later. Between 1950 and 1975 there was not a single one.",
        {
          table: {
            caption:
              "Official heatwaves in De Bilt. Source: KNMI, list of heatwaves, as of 28 December 2026.",
            head: ["Period", "Number", "Years"],
            rows: [
              [
                "1901-1950",
                "14",
                "1911 (2), 1922, 1923, 1930, 1936, 1941 (2), 1947 (4), 1948, 1950",
              ],
              [
                "1951-2000",
                "9",
                "1975, 1976, 1982, 1983, 1990, 1994, 1995, 1997, 1999",
              ],
              [
                "2001-2026",
                "17",
                "2001, 2003, 2004, 2005, 2006 (2), 2013, 2015, 2018 (2), 2019 (2), 2020, 2022, 2025 (2), 2026",
              ],
            ],
          },
        },
        {
          list: [
            "**Longest:** 29 July to 15 August 1975, 18 days.",
            "**Most tropical days:** 1976, with 10 of the 17 days above 30 degrees.",
            "**Last:** 18 to 29 June 2026, with 36.8 degrees in De Bilt on 26 June.",
          ],
        },
      ],
    },
    {
      heading: "What is the highest temperature ever in the Netherlands?",
      body: [
        "40.7 degrees, on 25 July 2019 in Gilze-Rijen. The old record of 38.6 degrees had stood since 1944. In June 2026 the KNMI station in Ell reached 39.4 degrees. On 26 June 2026 there was a [code red](/kennis/code-geel-oranje-rood) for heat for the first time.",
      ],
    },
    {
      heading: "What should you do in the heat?",
      body: [
        "When heat persists, the Dutch public health institute RIVM starts the National Heat Plan. The advice in brief:",
        {
          list: [
            "Drink enough, even if you aren’t thirsty.",
            "Keep your home cool with blinds or a fan, and open the windows once it has cooled down outside.",
            "Do heavy work before 12 noon or after 6 pm.",
            "Look out for older people, people with a chronic illness and people who live alone.",
          ],
        },
        "Headache, dizziness, tiredness and great thirst are signs that someone is getting too hot. Take them to a cool place and give them water. If it doesn’t get better, call the doctor. In a life-threatening situation, call 112.",
        "This page is not medical advice. For your own situation, see the RIVM site or ask your doctor.",
      ],
    },
    {
      heading: "Will climate change bring more heatwaves?",
      body: [
        "In today’s climate, heat like that of late June 2026 happens in June about once every twenty years. At the start of the last century it was almost impossible, according to KNMI. Read more in [climate change in the Netherlands](/kennis/klimaatverandering-nederland).",
      ],
    },
  ],
  questions: [
    {
      question: "How many days does a heatwave last at least?",
      answer:
        "Five days. On all of them it must be 25 degrees or more in De Bilt, and on at least three days 30 degrees or more. Those three don’t have to be in a row.",
    },
    {
      question: "Can there still be a heatwave in September?",
      answer:
        "None has started in September since 1901. The latest start was on 26 August, in 1930. Warm days still happen in September, but not a run of five with three tropical days.",
    },
    {
      question: "What is heat stress?",
      answer:
        "Heat stress is the strain that heat puts on your body. It depends not only on the temperature, but also on humidity, sun and wind. In humid air sweat evaporates less easily, so it is harder to lose heat.",
    },
  ],
  sources: [
    {
      label: "KNMI: heatwaves explained (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/hittegolf",
    },
    {
      label: "KNMI: list of heatwaves since 1901 (Dutch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/hittegolven",
    },
    {
      label: "KNMI: summer 2026 (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
    {
      label: "KNMI: the heat of June 2026 and climate change (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/hitte-van-vorige-week-was-zonder-klimaatverandering-vrijwel-onmogelijk-geweest",
    },
    {
      label: "KNMI: temperature passes the 40 degree mark (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/temperatuur-door-historische-grens-van-40-c",
    },
    {
      label: "RIVM: National Heat Plan (Dutch)",
      url: "https://www.rivm.nl/hitte/nationaal-hitteplan",
    },
  ],
});
