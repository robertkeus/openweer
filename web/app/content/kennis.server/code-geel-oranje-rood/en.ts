import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Code yellow, orange and red",
  title: "Dutch weather codes yellow, orange and red explained",
  description:
    "What do code yellow, orange and red from KNMI mean? Which wind, rain, heat, fog or snow they stand for, who decides on them and what you should do.",
  heading: "What do code yellow, orange and red mean?",
  answer:
    "KNMI, the Dutch weather institute, warns of dangerous weather with colour codes. Code yellow means there is a chance of dangerous weather: be alert. Code orange means a high chance and major effects: be prepared. Code red is the weather alarm: the weather can disrupt society, so take action and follow the instructions.",
  sections: [
    {
      heading: "Which code goes with which weather?",
      body: [
        "KNMI works with guidelines. These are the main ones:",
        {
          table: {
            caption:
              "KNMI guidelines by type of weather. Orange and red share the same limits; the expected effects decide which of the two it will be.",
            head: ["Weather", "Code yellow", "Code orange or red"],
            rows: [
              [
                "Gusts",
                "from 75 km/h",
                "from 100 km/h (120 on the coast in winter)",
              ],
              ["Rain", "50 mm in 24 hours", "more than 75 mm in 24 hours"],
              [
                "Thunderstorms",
                "gusts from 60 km/h or 30 mm in an hour",
                "gusts from 75 km/h or 50 mm in an hour",
              ],
              [
                "Snow",
                "up to 5 cm in 6 hours",
                "from 5 cm in 6 hours or 3 cm in an hour",
              ],
              [
                "Fog",
                "visibility below 200 metres",
                "visibility below 10 metres",
              ],
              [
                "Heat",
                "National Heat Plan active or one day of 35 °C",
                "three days of 34 °C, two days of 36 °C or one day of 38 °C",
              ],
              ["Cold", "wind chill of −15 °C", "wind chill of −20 °C"],
            ],
          },
        },
        "In winter the limit for code yellow is higher on the coast: gusts from 90 kilometres per hour. People and buildings there are used to more wind.",
      ],
    },
    {
      heading: "What is the difference between code orange and code red?",
      body: [
        "Not the weather itself, but its effects. The same storm does more harm on a busy Monday morning than on a Sunday night. With [glaze ice](/kennis/ijzel) in the rush hour, the whole country can grind to a halt.",
        "That is why KNMI first discusses the effects with the Weather Impact Team (Weer Impact Team). On 26 and 27 June 2026 there was a code red for [heat](/kennis/hittegolf) for the first time.",
      ],
    },
    {
      heading: "For which area and how far ahead?",
      body: [
        "KNMI warns up to 48 hours ahead. Since November 2026 a warning no longer has to cover a whole province. The area now follows the weather. That means fewer people get a warning they don’t need.",
      ],
    },
    {
      heading: "What should you do at each code?",
      body: [
        {
          list: [
            "**Code yellow:** be alert. Check the conditions before you leave, especially by bike or with a trailer.",
            "**Code orange:** be prepared. Change your plans and secure loose things in the garden.",
            "**Code red:** take action. Stay off the road if you don’t have to travel, and follow the instructions of the government and emergency services.",
          ],
        },
      ],
    },
    {
      heading: "Where can you find the current warnings?",
      body: [
        "At KNMI itself, on knmi.nl. OpenRainRadar shows the rain radar and the forecast, but no warnings. So don’t use OpenRainRadar to find out whether a code is in force.",
      ],
    },
  ],
  questions: [
    {
      question: "Do you have to stay at home during code red?",
      answer:
        "A code red is a warning, not a ban. The urgent advice is to stay off the road if you don’t have to travel. The government or the regional safety authority can take separate measures, and those are binding.",
    },
    {
      question: "Do you have to go to work during code orange or red?",
      answer:
        "The colour code doesn’t settle that. Talk to your employer and check what your contract or collective agreement says about working in dangerous weather.",
    },
    {
      question: "Is there a code green as well?",
      answer:
        "Yes. Code green means that no warning is in force. It can still rain or be windy, but not so much that it becomes dangerous for many people.",
    },
  ],
  sources: [
    {
      label: "KNMI: how warnings are made (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-waarschuwingen",
    },
    {
      label: "KNMI: warnings for gusts (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/windstoten",
    },
    {
      label: "KNMI: summer 2026 (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
  ],
});
