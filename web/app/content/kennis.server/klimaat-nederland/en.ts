import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Climate of the Netherlands",
  title: "Climate of the Netherlands: temperature and rain",
  description:
    "How warm, wet and sunny is the Netherlands? Monthly averages for De Bilt over 1991-2020, the differences by region, and how weather differs from climate.",
  heading: "What is the climate of the Netherlands like?",
  answer:
    "The Netherlands has a mild maritime climate: soft winters, cool summers and rain in every month. In De Bilt, in the centre of the country, it averaged 10.5 degrees from 1991 to 2020, with about 855 millimetres of rain a year. July is the warmest month, January the coldest and April the driest.",
  sections: [
    {
      heading: "How warm and wet is it in each month?",
      body: [
        "The table shows what is normal in De Bilt, in the middle of the country. Normal here means the average over the thirty years from 1991 to 2020. A single month can be very different.",
        {
          table: {
            caption:
              "Monthly averages in De Bilt, 1991-2020. Calculated by OpenRainRadar from KNMI’s daily values.",
            head: ["Month", "Average", "Daytime", "Night", "Rain", "Sunshine"],
            rows: [
              ["January", "3.6 °C", "6.1 °C", "0.9 °C", "71 mm", "67 hours"],
              ["February", "3.9 °C", "7.0 °C", "0.7 °C", "63 mm", "90 hours"],
              ["March", "6.5 °C", "10.5 °C", "2.4 °C", "58 mm", "139 hours"],
              ["April", "9.9 °C", "14.8 °C", "4.5 °C", "42 mm", "189 hours"],
              ["May", "13.4 °C", "18.3 °C", "8.0 °C", "59 mm", "217 hours"],
              ["June", "16.1 °C", "20.9 °C", "10.8 °C", "71 mm", "207 hours"],
              ["July", "18.2 °C", "23.1 °C", "13.0 °C", "85 mm", "214 hours"],
              ["August", "17.8 °C", "22.9 °C", "12.5 °C", "84 mm", "196 hours"],
              [
                "September",
                "14.7 °C",
                "19.5 °C",
                "10.0 °C",
                "78 mm",
                "153 hours",
              ],
              ["October", "10.9 °C", "14.8 °C", "7.1 °C", "81 mm", "119 hours"],
              ["November", "7.0 °C", "9.9 °C", "3.9 °C", "80 mm", "67 hours"],
              ["December", "4.2 °C", "6.7 °C", "1.6 °C", "84 mm", "56 hours"],
            ],
            rainColumn: 4,
          },
        },
        "What stands out: summer isn’t dry. In July and August about as much rain falls as in December. The difference is in how it falls. In winter it rains long and gently, in summer short and hard.",
      ],
    },
    {
      heading: "Where in the Netherlands is it warmest, wettest and sunniest?",
      body: [
        "The differences within the country are small, but you do notice them. The sea acts as a buffer: on the coast, summers are cooler and winters milder than in the east.",
        {
          table: {
            caption:
              "Yearly averages, 1991-2020. Calculated by OpenRainRadar from KNMI’s daily values.",
            head: [
              "Station",
              "Temperature",
              "Rain",
              "Sunshine",
              "Summer days",
              "Frost days",
            ],
            rows: [
              ["De Kooy", "10.5 °C", "787 mm", "1888 hours", "11", "35"],
              ["Leeuwarden", "9.9 °C", "829 mm", "1789 hours", "15", "51"],
              ["Eelde", "9.8 °C", "805 mm", "1683 hours", "24", "63"],
              ["Twente", "10.1 °C", "784 mm", "1685 hours", "32", "67"],
              ["Schiphol", "10.6 °C", "850 mm", "1780 hours", "22", "43"],
              ["De Bilt", "10.5 °C", "855 mm", "1715 hours", "28", "53"],
              ["Rotterdam", "10.7 °C", "882 mm", "1752 hours", "24", "47"],
              ["Vlissingen", "11.2 °C", "759 mm", "1887 hours", "17", "20"],
              ["Eindhoven", "10.7 °C", "749 mm", "1732 hours", "37", "58"],
              ["Maastricht", "10.7 °C", "757 mm", "1696 hours", "36", "51"],
            ],
            rainColumn: 2,
          },
        },
        "A **summer day** is a day of 25 degrees or more. A **frost day** is a day on which it freezes at some point in the 24 hours. Eindhoven has more than three times as many summer days as De Kooy, near Den Helder in the far north-west. Vlissingen, on the coast in the south-west, has the fewest frost days.",
      ],
    },
    {
      heading: "What is the difference between weather and climate?",
      body: [
        "**Weather** is what you see outside now: a shower, a warm afternoon, a storm. **Climate** is the average weather over a long time, usually thirty years, with everything that normally happens in it.",
        "So one cold winter says little about the climate, and neither does one hot summer. Only when the average shifts over decades does the climate change. That is happening in the Netherlands: read more about [climate change in the Netherlands](/kennis/klimaatverandering-nederland).",
      ],
    },
    {
      heading: "What were the most extreme years?",
      body: [
        {
          list: [
            "**Coldest year:** 1963, with an average of 7.9 degrees in De Bilt.",
            "**Wettest year:** 1998, with 1239.6 millimetres.",
            "**Driest year:** 1921, with 387.3 millimetres.",
            "**Sunniest year:** 2022, with 2208.7 hours of sunshine.",
          ],
        },
        "The ten warmest years since 1901 were all in 2006 or later.",
      ],
    },
    {
      heading: "What does this table not tell you?",
      body: [
        "An average is not a forecast. That July normally reaches 23 degrees says nothing about your Saturday. For that, look at [the radar and the forecast](/).",
        "The figures aren’t suited to reading a trend either. Stations and instruments have changed over the years, so KNMI advises against using these daily values that way.",
      ],
    },
  ],
  questions: [
    {
      question: "What is the wettest month of the year in the Netherlands?",
      answer:
        "In De Bilt, July gets the most rain on average: 85 millimetres over 1991-2020. August and December are close behind with 84 millimetres. April is the driest month with 42 millimetres.",
    },
    {
      question: "How many tropical days does the Netherlands have a year?",
      answer:
        "De Bilt had an average of five a year over 1991-2020. A tropical day is a day of 30 degrees or more. In the summer of 2026, De Bilt had eleven.",
    },
    {
      question: "How many days a year does it rain in the Netherlands?",
      answer:
        "On about 132 days a year, at least 1 millimetre of rain falls in De Bilt, averaged over 1991-2020. That is just over one day in three.",
    },
  ],
  sources: [
    {
      label: "KNMI: daily values of weather stations (Dutch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/daggegevens",
    },
    {
      label: "KNMI: list of yearly extremes (Dutch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/jaarextremen/jaar",
    },
    {
      label: "KNMI: summer 2026 (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
    {
      label: "KNMI: tropical days (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/tropische-dagen",
    },
  ],
});
