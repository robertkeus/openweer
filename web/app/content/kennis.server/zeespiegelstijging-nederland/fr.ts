import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Montée du niveau de la mer",
  title: "Niveau de la mer aux Pays-Bas : chiffres et prévisions",
  description:
    "Sur la côte néerlandaise, la mer est 29 centimètres plus haut qu’en 1890 et monte de plus en plus vite. Mesures, attentes pour 2050 et 2100 et incertitudes.",
  heading: "De combien le niveau de la mer monte-t-il aux Pays-Bas ?",
  answer:
    "Sur la côte néerlandaise, la mer est aujourd’hui 29 centimètres plus haut qu’en 1890. Elle monte plus vite qu’avant : environ 1,9 millimètre par an jusqu’en 1980, environ 3,2 ces dix dernières années. Le KNMI s’attend vers 2100 à une hausse de 26 à 124 centimètres, selon les émissions.",
  sections: [
    {
      heading: "Que montrent les mesures ?",
      body: [
        "Les Pays-Bas mesurent le niveau de la mer depuis le dix-neuvième siècle, à des endroits fixes le long de la côte. Voici ce que montre cette série :",
        {
          table: {
            caption:
              "Vitesse de la hausse le long de la côte néerlandaise. Source : Compendium voor de Leefomgeving (données néerlandaises sur l’environnement), 1890-2025.",
            head: ["Période", "Hausse par an"],
            rows: [
              ["Jusqu’en 1980", "environ 1,9 mm"],
              ["Depuis 1995", "environ 2,9 mm"],
              ["Dix dernières années", "environ 3,2 mm"],
            ],
          },
        },
        "Dans son bilan 2026 du niveau de la mer, l’institut de recherche Deltares arrive à 3,2 millimètres par an depuis 1993, avec une marge de 0,3 millimètre. Dans le monde, la hausse a été en moyenne de 3,4 millimètres par an sur 1993-2025.",
        "D’une année à l’autre, le niveau de la mer varie beaucoup, surtout à cause du vent. En 2024, la mer était en moyenne à 16,1 centimètres au-dessus du NAP, le niveau de référence néerlandais : le plus haut à ce jour. En 2025, c’était 11,2 centimètres. Cela ne veut pas dire que la hausse s’est arrêtée.",
      ],
    },
    {
      heading: "À quelle hauteur sera la mer en 2050 et en 2100 ?",
      body: [
        "Le KNMI, l’institut météo néerlandais, travaille avec un scénario à émissions basses et un à émissions élevées. Pour 2050, la différence est faible ; pour 2100, elle est grande.",
        {
          table: {
            caption:
              "Hausse attendue le long de la côte néerlandaise par rapport à 1991-2020. Source : KNMI’23, tableau 1.",
            head: ["Vers", "Émissions basses", "Émissions élevées"],
            rows: [
              ["2050", "24 cm (16 à 34)", "27 cm (19 à 38)"],
              ["2100", "44 cm (26 à 73)", "82 cm (59 à 124)"],
            ],
          },
        },
      ],
    },
    {
      heading: "Pourquoi le niveau de la mer monte-t-il ?",
      body: [
        {
          list: [
            "**L’eau chaude se dilate.** Un océan plus chaud prend plus de place.",
            "**Les glaciers et les calottes glaciaires fondent.** L’eau de fonte des terres finit dans la mer. La glace qui flotte déjà ne compte presque pas.",
            "**Le sol s’enfonce.** Le long de la côte néerlandaise, la terre descend un peu. Par rapport à elle, la mer monte donc davantage.",
          ],
        },
        "Les deux premières causes viennent du réchauffement de la Terre. Vous lirez comment il fonctionne dans [l’effet de serre](/kennis/broeikaseffect).",
      ],
    },
    {
      heading: "Qu’est-ce qui est incertain ?",
      body: [
        "La plus grande incertitude concerne la glace de l’Antarctique et du Groenland. Si elle se disloque plus vite que prévu, la mer pourrait être jusqu’à 2,5 mètres plus haut en 2100 avec des émissions élevées. Le KNMI juge cela possible, mais ne peut pas en donner la probabilité.",
        "Ce qui est sûr, c’est que la hausse continuera après 2100, même avec des émissions basses. Les océans et les calottes glaciaires réagissent lentement.",
      ],
    },
  ],
  questions: [
    {
      question: "Les Pays-Bas vont-ils se retrouver sous l’eau ?",
      answer:
        "Une grande partie des Pays-Bas est déjà sous le niveau de la mer et reste au sec grâce aux digues, aux dunes et aux pompes. Une mer plus haute rend cela plus difficile et plus cher. Ces chiffres portent sur le niveau de la mer, pas sur le risque d’inondation.",
    },
    {
      question: "À quelle vitesse la mer monte-t-elle aujourd’hui ?",
      answer:
        "Le long de la côte néerlandaise, environ 3,2 millimètres par an. Dans le monde, la moyenne de 1993 à 2025 était de 3,4 millimètres par an.",
    },
  ],
  sources: [
    {
      label:
        "Compendium voor de Leefomgeving : hausse du niveau de la mer 1890-2025 (en néerlandais)",
      url: "https://www.clo.nl/indicatoren/nl022912-zeespiegelstijging-langs-de-nederlandse-kust-en-mondiaal-1890-2025",
    },
    {
      label: "Deltares : bilan 2026 du niveau de la mer (en néerlandais)",
      url: "https://www.deltares.nl/nieuws/nieuwe-zeespiegelmonitor-bevestigt-versnelling-zeespiegelstijging",
    },
    {
      label:
        "Scénarios climatiques KNMI’23, rapport pour les utilisateurs (pdf, en néerlandais)",
      url: "https://cdn.knmi.nl/system/about_blocks/files/000/000/001/original/KNMI23_klimaatscenarios_gebruikersrapport_23-03.pdf",
    },
  ],
});
