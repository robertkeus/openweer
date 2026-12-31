import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Le changement climatique aux Pays-Bas",
  title: "Changement climatique aux Pays-Bas : quels effets ?",
  description:
    "Les Pays-Bas se réchauffent, avec des étés plus secs et des hivers plus humides. Les mesures jusqu’en 2026 et les scénarios du KNMI pour 2050 et 2100.",
  heading: "Que voit-on du changement climatique aux Pays-Bas ?",
  answer:
    "Les Pays-Bas se réchauffent, le niveau de la mer monte et la chaleur est plus fréquente. Les dix années les plus chaudes depuis 1901 datent toutes de 2006 ou après. Selon les scénarios du KNMI, les étés seront plus secs et les hivers plus humides. L’ampleur dépend surtout des futures émissions mondiales de gaz à effet de serre.",
  sections: [
    {
      heading: "De combien le pays s’est-il réchauffé ?",
      body: [
        "Voici les années les plus chaudes à De Bilt depuis le début des mesures en 1901 :",
        {
          table: {
            caption:
              "Les dix années les plus chaudes à De Bilt, 1901-2026. Source : KNMI, liste des extrêmes annuels. Le chiffre de 2026 est provisoire.",
            head: ["Année", "Température moyenne"],
            rows: [
              ["2024", "11,8 °C"],
              ["2023", "11,8 °C"],
              ["2026", "11,8 °C (provisoire)"],
              ["2014", "11,7 °C"],
              ["2020", "11,7 °C"],
              ["2022", "11,6 °C"],
              ["2025", "11,4 °C"],
              ["2018", "11,4 °C"],
              ["2006", "11,2 °C"],
              ["2007", "11,2 °C"],
            ],
          },
        },
        "À titre de comparaison : la moyenne de 1991 à 2020 était de 10,5 degrés. Dans une actualité du 28 décembre 2026, le KNMI, l’institut météo néerlandais, donne pour 2026 une moyenne provisoire de 11,7 degrés. La liste et l’actualité diffèrent donc d’un dixième.",
      ],
    },
    {
      heading: "La chaleur extrême vient-elle du changement climatique ?",
      body: [
        "Pour chaque vague de chaleur, on peut calculer à quel point le changement climatique l’a rendue plus probable. Le KNMI l’a fait pour la chaleur du 24 au 26 juin 2026. Dans le climat actuel, trois jours pareils se produisent en juin environ une fois tous les vingt ans. Au début du siècle dernier, c’était presque impossible.",
        "Cela ne veut pas dire que chaque jour chaud est dû au changement climatique. Le temps continue de varier d’un jour à l’autre. Mais ces variations partent désormais d’une moyenne plus élevée. Lisez aussi [quand on parle de vague de chaleur](/kennis/hittegolf).",
      ],
    },
    {
      heading: "Que prévoit le KNMI pour 2050 et 2100 ?",
      body: [
        "Le KNMI travaille avec des scénarios : des avenirs possibles, pas des prédictions. Dans le scénario bas, les émissions mondiales diminuent vite. Dans le scénario haut, elles continuent d’augmenter. Les chiffres sont des changements par rapport à 1991-2020.",
        {
          table: {
            caption:
              "Scénarios climatiques pour les Pays-Bas. Source : KNMI’23, tableau 1. Les fourchettes sont les extrêmes de la variante humide et de la variante sèche.",
            head: ["Changement", "Émissions basses", "Émissions élevées"],
            rows: [
              ["Température vers 2050", "+0,9 °C", "+1,5 à 1,6 °C"],
              ["Température vers 2100", "+0,9 °C", "+4,1 à 4,4 °C"],
              ["Pluie en été vers 2100", "−2 à −8 %", "−12 à −29 %"],
              ["Pluie en hiver vers 2100", "+4 à +5 %", "+14 à +24 %"],
              ["Niveau de la mer vers 2100", "+26 à 73 cm", "+59 à 124 cm"],
            ],
          },
        },
        "Le KNMI ne donne pas de probabilité par scénario. Le scénario haut est toutefois devenu moins probable. Ils servent de limites entre lesquelles les Pays-Bas peuvent se préparer. Lisez-en plus sur [la montée du niveau de la mer](/kennis/zeespiegelstijging-nederland).",
      ],
    },
    {
      heading: "L’être humain en est-il la cause ?",
      body: [
        "Oui, selon le KNMI, l’être humain est la principale cause du réchauffement. En brûlant du charbon, du pétrole et du gaz, on ajoute du CO2 dans l’air, et celui-ci retient la chaleur. Vous lirez comment cela fonctionne dans [l’effet de serre](/kennis/broeikaseffect).",
        "En 2025, les Pays-Bas ont émis 36 pour cent de gaz à effet de serre de moins qu’en 1990, selon l’office des statistiques CBS et l’institut RIVM. C’était tout de même 0,8 pour cent de plus qu’en 2024. L’objectif légal est de 55 pour cent de moins en 2030.",
      ],
    },
    {
      heading: "Qu’est-ce qui reste incertain ?",
      body: [
        {
          list: [
            "**Combien le monde va émettre.** C’est un choix humain, pas un phénomène naturel. Il y a donc plusieurs scénarios.",
            "**À quelle vitesse les calottes glaciaires vont fondre.** Cela compte surtout pour le niveau de la mer après 2050.",
            "**À quel point il fera plus humide ou plus sec.** Pour la pluie, les modèles divergent davantage que pour la température. Chaque scénario a donc une variante humide et une variante sèche.",
          ],
        },
      ],
    },
  ],
  questions: [
    {
      question: "Quelle a été l’année la plus chaude aux Pays-Bas ?",
      answer:
        "2023 et 2024 ont été les années les plus chaudes depuis 1901, toutes deux avec 11,8 degrés en moyenne à De Bilt. 2026 en est proche, avec un chiffre provisoire de 11,7 ou 11,8 degrés.",
    },
    {
      question: "Fera-t-il plus souvent 40 degrés aux Pays-Bas ?",
      answer:
        "Les 40 degrés ont été atteints pour la première fois le 25 juillet 2019, avec un record de 40,7 degrés à Gilze-Rijen. Dans le scénario à émissions élevées, le KNMI s’attend à 40 degrés presque chaque année à la fin de ce siècle. Avec des émissions basses, cela reste plus rare.",
    },
    {
      question: "Peut-il encore faire froid quand le climat se réchauffe ?",
      answer:
        "Oui. Un hiver avec de la neige et un gel sévère reste possible, car le temps varie d’une année à l’autre. Mais la probabilité diminue.",
    },
  ],
  sources: [
    {
      label: "KNMI : la bande climatique de 2026 (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/het-klimaatstreepje-kleurt-opnieuw-rood-voor-2026",
    },
    {
      label: "KNMI : liste des extrêmes annuels (en néerlandais)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/jaarextremen/jaar",
    },
    {
      label:
        "KNMI : la chaleur de juin 2026 et le changement climatique (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/hitte-van-vorige-week-was-zonder-klimaatverandering-vrijwel-onmogelijk-geweest",
    },
    {
      label:
        "KNMI : questions sur les scénarios climatiques KNMI’23 (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/knmi-23-klimaatscenario-s",
    },
    {
      label:
        "Scénarios climatiques KNMI’23, rapport pour les utilisateurs (pdf, en néerlandais)",
      url: "https://cdn.knmi.nl/system/about_blocks/files/000/000/001/original/KNMI23_klimaatscenarios_gebruikersrapport_23-03.pdf",
    },
    {
      label: "CBS : émissions de gaz à effet de serre en 2025 (en néerlandais)",
      url: "https://www.cbs.nl/nl-nl/nieuws/2026/11/stijging-uitstoot-broeikasgassen-in-2025",
    },
  ],
});
