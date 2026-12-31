import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "The greenhouse effect",
  title: "The greenhouse effect: how it works and what we change",
  description:
    "Without the greenhouse effect, Earth would average -18 degrees. Read how greenhouse gases hold on to heat, which gases they are and how much CO2 is in the air.",
  heading: "How does the greenhouse effect work?",
  answer:
    "The sun warms the Earth, and the Earth gives off that heat again. Greenhouse gases in the air, such as water vapour and CO2, hold on to part of it. That is why Earth averages about 15 degrees instead of 18 degrees below zero. More greenhouse gas means that more heat stays.",
  sections: [
    {
      heading: "Is the greenhouse effect bad?",
      body: [
        "No, the natural greenhouse effect makes life on Earth possible. Without it, it would be 33 degrees colder here on average.",
        "The problem is that it is getting stronger. Since industry took off, people have added a lot of greenhouse gas in a short time. The extra heat that stays behind is warming the Earth.",
      ],
    },
    {
      heading: "Which greenhouse gases are there?",
      body: [
        "The main gases that are increasing because of people are CO2, methane and nitrous oxide. The figures are world averages.",
        {
          table: {
            caption:
              "Greenhouse gases in the air in 2025. Source: World Meteorological Organization (WMO), October 2026.",
            head: ["Gas", "Amount", "Compared with 1750"],
            rows: [
              ["CO2 (carbon dioxide)", "426.8 ppm", "153%"],
              ["CH4 (methane)", "1948 ppb", "267%"],
              ["N2O (nitrous oxide)", "339.1 ppb", "126%"],
            ],
          },
        },
        "**Ppm** means parts per million: out of every million particles of air, almost 427 are CO2. **Ppb** is per billion. That sounds like very little, but the rest of the air, mainly nitrogen and oxygen, holds no heat.",
      ],
    },
    {
      heading: "What about water vapour?",
      body: [
        "Water vapour accounts for almost two thirds of the natural greenhouse effect. Still, it is not the cause of the warming. How much water vapour the air holds depends on the temperature: warm air can hold more of it.",
        "So water vapour strengthens what is already happening. When CO2 makes it warmer, more water vapour enters the air, and that holds on to a little more heat.",
      ],
    },
    {
      heading: "How fast is the amount of CO2 rising?",
      body: [
        "Faster and faster. In the 1960s an average of 0.8 ppm was added each year. Between 2011 and 2020 it was 2.4 ppm a year. From 2024 to 2025 it was 2.8 ppm.",
        "CO2 stays in the air for a long time. So when emissions fall, the amount keeps rising at first, only more slowly. What that means for the Netherlands is explained in [climate change in the Netherlands](/kennis/klimaatverandering-nederland).",
      ],
    },
  ],
  questions: [
    {
      question:
        "What is the difference between the greenhouse effect and climate change?",
      answer:
        "The greenhouse effect is gases in the air holding on to heat. That has always happened. Climate change is what follows when the effect gets stronger because more greenhouse gas is added.",
    },
    {
      question:
        "Does the hole in the ozone layer have to do with the greenhouse effect?",
      answer:
        "They are two different things. The ozone layer blocks harmful UV radiation from the sun. The greenhouse effect is about heat that the Earth itself gives off.",
    },
    {
      question: "How much CO2 is in the air?",
      answer:
        "In 2025 the world average was 426.8 ppm, according to the WMO. That is 153 percent of the amount around 1750, so more than half as much again.",
    },
  ],
  sources: [
    {
      label: "KNMI: the greenhouse effect explained (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/broeikaseffect",
    },
    {
      label: "KNMI: how do greenhouse gases warm the Earth? (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/hoe-warmen-broeikasgassen-de-aarde-op",
    },
    {
      label: "KNMI: water vapour as a greenhouse gas (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/broeikasgas-waterdamp/",
    },
    {
      label: "WMO: greenhouse gas levels once again reach record high",
      url: "https://wmo.int/media/press-release/greenhouse-gas-levels-once-again-reach-record-high",
    },
  ],
});
