import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Sea level rise",
  title: "Sea level rise in the Netherlands: figures to 2100",
  description:
    "The sea on the Dutch coast is 29 centimetres higher than in 1890 and rising faster. The measurements, what is expected for 2050 and 2100, and the unknowns.",
  heading: "How much is the sea level rising in the Netherlands?",
  answer:
    "On the Dutch coast the sea is now 29 centimetres higher than in 1890. It is rising faster than before: about 1.9 millimetres a year until 1980 and about 3.2 in the last ten years. KNMI, the Dutch weather institute, expects a rise of 26 to 124 centimetres around 2100, depending on emissions.",
  sections: [
    {
      heading: "What do the measurements show?",
      body: [
        "The Netherlands has measured the sea level since the nineteenth century, at fixed points along the coast. Those records give this picture:",
        {
          table: {
            caption:
              "Speed of the rise along the Dutch coast. Source: Compendium voor de Leefomgeving (Dutch environmental data), 1890-2025.",
            head: ["Period", "Rise per year"],
            rows: [
              ["Until 1980", "about 1.9 mm"],
              ["From 1995", "about 2.9 mm"],
              ["Last ten years", "about 3.2 mm"],
            ],
          },
        },
        "In its 2026 sea level monitor, the research institute Deltares arrives at 3.2 millimetres a year since 1993, with a margin of 0.3 millimetres. Worldwide, the average rise over 1993-2025 was 3.4 millimetres a year.",
        "The sea level varies a lot from year to year, mainly because of the wind. In 2024 the sea averaged 16.1 centimetres above NAP, the Dutch reference level, the highest so far. In 2025 it was 11.2 centimetres. That doesn’t mean the rise has stopped.",
      ],
    },
    {
      heading: "How high will the sea be in 2050 and 2100?",
      body: [
        "KNMI works with one scenario with low and one with high greenhouse gas emissions. For 2050 that makes little difference, for 2100 a lot.",
        {
          table: {
            caption:
              "Expected rise along the Dutch coast compared with 1991-2020. Source: KNMI’23, table 1.",
            head: ["Around", "Low emissions", "High emissions"],
            rows: [
              ["2050", "24 cm (16 to 34)", "27 cm (19 to 38)"],
              ["2100", "44 cm (26 to 73)", "82 cm (59 to 124)"],
            ],
          },
        },
      ],
    },
    {
      heading: "Why is the sea level rising?",
      body: [
        {
          list: [
            "**Warm water expands.** A warmer ocean takes up more space.",
            "**Glaciers and ice sheets are melting.** Meltwater from land ends up in the sea. Ice that already floats in the sea hardly counts.",
            "**The ground is sinking.** Along the Dutch coast the land sinks a little. Compared with that land, the sea then rises extra.",
          ],
        },
        "The first two are caused by the warming of the Earth. How that works is explained in [the greenhouse effect](/kennis/broeikaseffect).",
      ],
    },
    {
      heading: "What is uncertain?",
      body: [
        "The biggest uncertainty is the ice on Antarctica and Greenland. If it breaks up faster than is expected now, the sea could be up to 2.5 metres higher in 2100 with high emissions. KNMI calls that possible, but can’t say how likely it is.",
        "What is certain is that the rise will go on after 2100, even with low emissions. Oceans and ice sheets respond slowly.",
      ],
    },
  ],
  questions: [
    {
      question: "Will the Netherlands end up under water?",
      answer:
        "A large part of the Netherlands is already below sea level and stays dry thanks to dykes, dunes and pumps. A higher sea makes that harder and more expensive. These figures are about the sea level, not about the chance of a flood.",
    },
    {
      question: "How fast is the sea rising now?",
      answer:
        "Along the Dutch coast, about 3.2 millimetres a year. Worldwide, the average over 1993 to 2025 was 3.4 millimetres a year.",
    },
  ],
  sources: [
    {
      label:
        "Compendium voor de Leefomgeving: sea level rise 1890-2025 (Dutch)",
      url: "https://www.clo.nl/indicatoren/nl022912-zeespiegelstijging-langs-de-nederlandse-kust-en-mondiaal-1890-2025",
    },
    {
      label: "Deltares: sea level monitor 2026 (Dutch)",
      url: "https://www.deltares.nl/nieuws/nieuwe-zeespiegelmonitor-bevestigt-versnelling-zeespiegelstijging",
    },
    {
      label: "KNMI’23 climate scenarios, report for users (pdf, Dutch)",
      url: "https://cdn.knmi.nl/system/about_blocks/files/000/000/001/original/KNMI23_klimaatscenarios_gebruikersrapport_23-03.pdf",
    },
  ],
});
