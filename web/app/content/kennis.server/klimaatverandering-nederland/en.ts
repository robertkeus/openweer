import { translated } from "../article";
import { nl } from "./nl";

export const en = translated(nl, {
  name: "Climate change in the Netherlands",
  title: "Climate change in the Netherlands: what do you notice?",
  description:
    "The Netherlands is getting warmer, with drier summers and wetter winters. Measurements up to 2026 and KNMI’s expectations for 2050 and 2100, with sources.",
  heading: "What do you notice of climate change in the Netherlands?",
  answer:
    "The Netherlands is getting warmer, the sea level is rising and heat is more common. The ten warmest years since 1901 were all in 2006 or later. According to KNMI’s climate scenarios, summers will get drier and winters wetter. By how much depends mainly on how much greenhouse gas the world still emits.",
  sections: [
    {
      heading: "How much warmer has it become?",
      body: [
        "These are the warmest years in De Bilt since measurements began in 1901:",
        {
          table: {
            caption:
              "The ten warmest years in De Bilt, 1901-2026. Source: KNMI, list of yearly extremes. The 2026 figure is provisional.",
            head: ["Year", "Average temperature"],
            rows: [
              ["2024", "11.8 °C"],
              ["2023", "11.8 °C"],
              ["2026", "11.8 °C (provisional)"],
              ["2014", "11.7 °C"],
              ["2020", "11.7 °C"],
              ["2022", "11.6 °C"],
              ["2025", "11.4 °C"],
              ["2018", "11.4 °C"],
              ["2006", "11.2 °C"],
              ["2007", "11.2 °C"],
            ],
          },
        },
        "For comparison: the average over 1991-2020 was 10.5 degrees. In a news item of 28 December 2026, KNMI, the Dutch weather institute, gives a provisional average of 11.7 degrees for 2026. So the list and the news item differ by a tenth.",
      ],
    },
    {
      heading: "Is extreme heat caused by climate change?",
      body: [
        "For each heatwave you can calculate how much climate change has raised the odds. KNMI did that for the heat of 24 to 26 June 2026. In today’s climate, three days like that happen in June about once every twenty years. At the start of the last century they were almost impossible.",
        "That doesn’t mean every warm day is caused by climate change. The weather still varies from day to day. But that variation now starts from a higher average. Read also [when it is a heatwave](/kennis/hittegolf).",
      ],
    },
    {
      heading: "What does KNMI expect for 2050 and 2100?",
      body: [
        "KNMI works with scenarios: possible futures, not predictions. In the low scenario, emissions fall quickly worldwide. In the high scenario, they keep rising. The figures are changes compared with 1991-2020.",
        {
          table: {
            caption:
              "Climate scenarios for the Netherlands. Source: KNMI’23, table 1. The ranges are the extremes of the wet and the dry variant.",
            head: ["Change", "Low emissions", "High emissions"],
            rows: [
              ["Temperature around 2050", "+0.9 °C", "+1.5 to 1.6 °C"],
              ["Temperature around 2100", "+0.9 °C", "+4.1 to 4.4 °C"],
              ["Summer rain around 2100", "−2 to −8%", "−12 to −29%"],
              ["Winter rain around 2100", "+4 to +5%", "+14 to +24%"],
              ["Sea level around 2100", "+26 to 73 cm", "+59 to 124 cm"],
            ],
          },
        },
        "KNMI doesn’t say how likely each scenario is. The high scenario has become less likely, though. They are meant as limits within which the Netherlands can prepare. Read more about [the rise in sea level](/kennis/zeespiegelstijging-nederland).",
      ],
    },
    {
      heading: "Are people the cause?",
      body: [
        "Yes, according to KNMI, people are the main cause of the warming. Burning coal, oil and gas puts more CO2 into the air, and that holds on to heat. How that works is explained in [the greenhouse effect](/kennis/broeikaseffect).",
        "In 2025 the Netherlands emitted 36 percent less greenhouse gas than in 1990, according to Statistics Netherlands (CBS) and the health institute RIVM. That was 0.8 percent more than in 2024, however. The legal target is 55 percent less in 2030.",
      ],
    },
    {
      heading: "What don’t we know for sure?",
      body: [
        {
          list: [
            "**How much the world will emit.** That is a choice people make, not a natural phenomenon. That is why there are several scenarios.",
            "**How fast the ice sheets will melt.** This matters most for the sea level after 2050.",
            "**Exactly how much wetter or drier it will get.** The models disagree more on rain than on temperature. That is why each scenario has a wet and a dry variant.",
          ],
        },
      ],
    },
  ],
  questions: [
    {
      question: "What was the warmest year in the Netherlands?",
      answer:
        "2023 and 2024 were the warmest years since 1901, both with an average of 11.8 degrees in De Bilt. 2026 is close, with a provisional figure of 11.7 or 11.8 degrees.",
    },
    {
      question: "Will the Netherlands reach 40 degrees more often?",
      answer:
        "It reached 40 degrees for the first time on 25 July 2019, with 40.7 degrees in Gilze-Rijen as the record. In the scenario with high emissions, KNMI expects 40 degrees almost every year by the end of this century. With low emissions it stays rarer.",
    },
    {
      question: "Can it still get cold when the climate is warming?",
      answer:
        "Yes. A winter with snow and hard frost remains possible, because the weather varies from year to year. The chance of one does get smaller.",
    },
  ],
  sources: [
    {
      label: "KNMI: the climate stripe for 2026 (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/het-klimaatstreepje-kleurt-opnieuw-rood-voor-2026",
    },
    {
      label: "KNMI: list of yearly extremes (Dutch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/jaarextremen/jaar",
    },
    {
      label: "KNMI: the heat of June 2026 and climate change (Dutch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/hitte-van-vorige-week-was-zonder-klimaatverandering-vrijwel-onmogelijk-geweest",
    },
    {
      label: "KNMI: questions about the KNMI’23 climate scenarios (Dutch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/knmi-23-klimaatscenario-s",
    },
    {
      label: "KNMI’23 climate scenarios, report for users (pdf, Dutch)",
      url: "https://cdn.knmi.nl/system/about_blocks/files/000/000/001/original/KNMI23_klimaatscenarios_gebruikersrapport_23-03.pdf",
    },
    {
      label: "CBS: greenhouse gas emissions in 2025 (Dutch)",
      url: "https://www.cbs.nl/nl-nl/nieuws/2026/11/stijging-uitstoot-broeikasgassen-in-2025",
    },
  ],
});
