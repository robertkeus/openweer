import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Thunderstorms",
  title: "Thunderstorms: how they form, distance and safety",
  description:
    "How does a thunderstorm form, how do you work out how far away it is and where are you safe? With the three-seconds-per-kilometre rule and KNMI figures.",
  heading: "How does a thunderstorm form and when is it dangerous?",
  answer:
    "A thunderstorm forms when warm, moist air rises quickly and builds tall shower clouds. Inside such a cloud a difference in electric charge builds up, which is released as lightning. If you hear the thunder within ten seconds of the flash, the storm is less than about three kilometres away, and that is dangerously close.",
  sections: [
    {
      heading: "How far away is the thunderstorm?",
      body: [
        "Count the seconds between the flash and the thunder and divide by three. That is the distance in kilometres. You see light at once, but sound takes about three seconds to travel a kilometre.",
        {
          table: {
            caption: "From seconds to kilometres.",
            head: ["Seconds after the flash", "Distance"],
            rows: [
              ["3", "about 1 km"],
              ["10", "just over 3 km: dangerously close"],
              ["15", "about 5 km"],
              ["30", "about 10 km"],
            ],
          },
        },
        "A storm can come closer quickly. So don’t wait until you count ten seconds, but go inside in time. On [the rain radar](/) you can see which way the storm is heading.",
      ],
    },
    {
      heading: "Where are you safe in a thunderstorm?",
      body: [
        {
          list: [
            "**Safe:** in a house or other building, in a closed car or in a metal caravan. The metal leads the current around you to the ground.",
            "**Not safe:** under a tree, on open water or in an open field.",
          ],
        },
        "In the Netherlands, lightning kills one to two people a year on average.",
      ],
    },
    {
      heading: "What causes lightning and thunder?",
      body: [
        "A thunderstorm needs warm, moist air that rises quickly. In summer, thunderclouds can grow as tall as fifteen kilometres. The rising and sinking air leaves electric charge in different parts of the cloud.",
        "When the difference gets too big, a spark jumps across: lightning. It makes the air around it glowing hot in an instant. The air expands so fast that you hear a bang: thunder.",
        "A thunderstorm also cools the air. The temperature can drop by 10 to 15 degrees in less than half an hour.",
      ],
    },
    {
      heading: "When and where are thunderstorms most common?",
      body: [
        "About 95 percent of all lightning happens in the summer half of the year. According to KNMI, the number of days with thunder over 1971-2000 ranged from just over twenty in the north-east of the Netherlands to about 34 in the south-west of Brabant.",
      ],
    },
    {
      heading: "When does KNMI issue a warning?",
      body: [
        "With a code yellow for thunderstorms, KNMI expects gusts from 60 kilometres per hour, 30 millimetres of rain in an hour or hail of up to 2 centimetres. From code orange it is gusts from 75 kilometres per hour, 50 millimetres in an hour or larger hail. Read more in [code yellow, orange and red](/kennis/code-geel-oranje-rood).",
      ],
    },
    {
      heading: "Can you predict a thunderstorm?",
      body: [
        "Partly. Whether there is a chance of thunder is often known a day or two ahead. Whether your village will get a storm only becomes clear shortly before. Summer showers form and vanish quickly, which also makes them [hard to follow on the radar](/kennis/regenradar).",
        "OpenRainRadar shows rain, not lightning. A dark spot on the radar is a heavy shower, but you can’t tell from it whether there is thunder.",
      ],
    },
  ],
  questions: [
    {
      question: "How many seconds are there between lightning and thunder?",
      answer:
        "About three seconds for each kilometre of distance. So at nine seconds, the thunderstorm is about three kilometres away.",
    },
    {
      question: "Can there be thunder in winter?",
      answer:
        "Yes, but it is less common. About 95 percent of all lightning happens in the summer half of the year.",
    },
  ],
  sources: [
    {
      label: "KNMI: warnings for thunderstorms (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/onweersbuien",
    },
    {
      label: "KNMI: fact sheet on thunderstorms (pdf, Dutch)",
      url: "https://cdn.knmi.nl/knmi/pdf/bibliotheek/weerbrochures/FS_Onweer.pdf",
    },
    {
      label: "KNMI: how warnings are made (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-waarschuwingen",
    },
  ],
});
