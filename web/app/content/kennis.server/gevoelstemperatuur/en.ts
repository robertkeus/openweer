import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Wind chill",
  title: "Wind chill: table and explanation in °C and km/h",
  description:
    "At 0 °C with a 20 km/h wind it feels like −5. Look up in the table how cold it feels and read how OpenRainRadar works out the ‘Feels like’ value.",
  heading: "Why does 0 °C sometimes feel like −5?",
  answer:
    "At 0 °C with a wind of 20 kilometres per hour, it feels like −5 degrees outside. The wind blows away the thin layer of warm air next to your skin, so you lose heat faster. Wind chill tells you at what temperature you would cool down just as fast without wind.",
  sections: [
    {
      heading: "How do you read the table?",
      body: [
        "Find the air temperature at the top and the average wind speed on the left. Where the column and the row meet, you can read how cold it feels. A short [gust](/kennis/windkracht) can be stronger than the average.",
        {
          table: {
            caption:
              "Wind chill in degrees, rounded to whole numbers. Source: KNMI.",
            head: ["Wind", "5 °C", "0 °C", "−5 °C"],
            rows: [
              ["10 km/h", "3", "−3", "−9"],
              ["20 km/h", "1", "−5", "−12"],
              ["30 km/h", "0", "−6", "−13"],
              ["45 km/h", "−1", "−8", "−15"],
            ],
          },
        },
        "Say it is 5 °C. In a street with a wind of 10 km/h it feels like 3 degrees. On an open dyke with a 30 km/h wind, the same temperature feels like 0 degrees.",
      ],
    },
    {
      heading: "How does KNMI work this out?",
      body: [
        "In winter KNMI, the Dutch weather institute, uses the JAG/TI formula. It takes the air temperature at a height of 1.5 metres and the average wind speed at 10 metres. The formula estimates how much heat a walking adult loses.",
        "Warmth from the sun is not included. So if you walk in the sun, or stand behind a wall out of the wind, it can feel warmer.",
      ],
    },
    {
      heading: "Where can you find ‘Feels like’?",
      body: [
        "[Search for your place on the radar](/?zoek). The current measurements show the temperature in large figures. Next to it, **Feels like** tells you how warm or cold it feels.",
        "At 10 °C or colder with a wind of more than 1.34 metres per second, OpenRainRadar uses the winter formula. From 26 °C, humidity counts as well if it is known. Between those temperatures, both figures show the same value.",
      ],
    },
  ],
  questions: [
    {
      question: "Can you measure wind chill?",
      answer:
        "A thermometer measures how warm the air is. Wind chill is a calculation. In winter you also need the average wind speed for it.",
    },
    {
      question: "Is it freezing when it feels like −1 degree?",
      answer:
        "Not necessarily. At 5 °C with a 45 km/h wind it feels like −1 degree, but the air is still 5 °C. Wind chill doesn’t tell you whether the road is frozen either.",
    },
    {
      question: "When does KNMI warn of cold?",
      answer:
        "KNMI can issue a warning at a wind chill of −15 degrees or lower. Whether there will be a warning, and in which colour, depends on the expected effects.",
    },
  ],
  sources: [
    {
      label: "KNMI on wind chill in winter (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/gevoelstemperatuur-in-de-winter",
    },
    {
      label: "KNMI, formula and full table (pdf, Dutch)",
      url: "https://cdn.knmi.nl/system/ckeditor_assets/attachments/65/gevoelstemperatuur.pdf",
    },
    {
      label: "KNMI on warnings for cold (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/kou",
    },
    {
      label: "How OpenRainRadar works out ‘Feels like’, in the source code",
      url: "https://github.com/robertkeus/OpenRainRadar/blob/main/api/src/openweer/api/routes/weather.py",
    },
  ],
});
