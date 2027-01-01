import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Glaze ice",
  title: "What is glaze ice? Freezing rain, sleet, snow and hail",
  description:
    "Glaze ice is rain that freezes as soon as it touches the ground. Read how it forms, why it is so slippery, how ice pellets differ and what to do.",
  heading: "What is glaze ice?",
  answer:
    "Glaze ice (ijzel in Dutch) is rain that freezes the moment it touches the ground. The drops fall from the cloud as liquid, but the road or pavement is colder than zero degrees. That leaves a thin, clear layer of ice. You can hardly see it, which is what makes it so dangerous.",
  sections: [
    {
      heading: "How does glaze ice form?",
      body: [
        "Usually at the end of a spell of frost. Mild air flows in, but it is lighter and slides over the cold air. A few hundred metres up it is then above zero, while it is still freezing below.",
        "Snow or ice melts to rain in that warm layer and then falls on frozen ground. There the rain turns to ice at once.",
      ],
    },
    {
      heading: "How does it differ from ice pellets, hail and snow?",
      body: [
        {
          table: {
            caption: "Types of wintry precipitation.",
            head: ["Type", "What falls?", "Where does it freeze?"],
            rows: [
              ["Glaze ice", "liquid rain", "on the ground"],
              [
                "Ice pellets",
                "clear grains of ice",
                "in the air, just above it",
              ],
              ["Hail", "hard balls of ice", "high up in a shower cloud"],
              ["Snow", "flakes", "in the cloud, from water vapour"],
            ],
          },
        },
        "Ice pellets bounce and lie loose on the road. Glaze ice sticks to it. That makes gritting harder, especially when the rain washes the salt away.",
      ],
    },
    {
      heading: "Why is glaze ice so hard to predict?",
      body: [
        "Half a degree makes the difference between a wet road and an ice rink. Forecasters also need to know exactly how thick the layer of cold air is and how cold the ground still is. That is why KNMI, the Dutch weather institute, calls glaze ice hard to forecast.",
        "A rain radar only shows that something is falling, not whether it freezes on your pavement. OpenRainRadar can’t show that either. So when there is frost, always check the KNMI warnings.",
      ],
    },
    {
      heading: "What should you do when there is glaze ice?",
      body: [
        {
          list: [
            "Put off your trip if you can. After a few hours of thaw, most of the ice is gone.",
            "If you do have to go, drive slowly, keep a long distance and brake gently.",
            "Walk on grass or gravel rather than on paving stones.",
            "For conditions on Dutch roads, see rwsverkeersinfo.nl.",
          ],
        },
      ],
    },
    {
      heading: "How often does glaze ice happen?",
      body: [
        "Severe glaze ice is rare, but not exceptional. Before the glaze ice of 22 and 23 January 2026, KNMI had issued [code orange or red](/kennis/code-geel-oranje-rood) for it 34 times since 2010. On 23 January 2026 there was a code orange in the north.",
        "In the Dutch news almost any slippery road is called ijzel. For a meteorologist it is only glaze ice when rain freezes. Water that freezes after a wet day is something else: refreezing of a wet road (opvriezing).",
      ],
    },
  ],
  questions: [
    {
      question: "Can there be glaze ice when it is above zero?",
      answer:
        "Yes. A thermometer measures the air at a height of one and a half metres. The ground can still be below zero, especially after a few days of frost. Bridges and flyovers are often the first to get slippery.",
    },
    {
      question: "What is the difference between glaze ice and ice pellets?",
      answer:
        "With glaze ice, the rain only freezes on the ground. With ice pellets, the drops have already frozen in the air and small, clear grains of ice fall.",
    },
    {
      question: "How long does glaze ice last?",
      answer:
        "That depends on how fast it thaws. It is often over after a few hours, because the mild air then reaches the ground as well. If the cold stays, it can last a day or longer.",
    },
  ],
  sources: [
    {
      label: "KNMI: warnings for slippery roads (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/gladheid",
    },
    {
      label: "KNMI: live blog on glaze ice, 22 and 23 January 2026 (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/liveblog-gladheid-door-ijzel-22-23-januari-2026",
    },
  ],
});
