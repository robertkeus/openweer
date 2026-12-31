import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Vague de chaleur",
  title: "Vague de chaleur aux Pays-Bas : définition et liste",
  description:
    "Aux Pays-Bas, une vague de chaleur dure au moins cinq jours à 25 degrés ou plus à De Bilt, dont trois à 30 ou plus. Toutes les vagues depuis 1901.",
  heading: "Quand parle-t-on de vague de chaleur ?",
  answer:
    "Aux Pays-Bas, on parle de vague de chaleur quand il fait 25 degrés ou plus à De Bilt pendant au moins cinq jours de suite, dont au moins trois à 30 degrés ou plus. Il y en a eu quarante depuis 1901. La dernière a duré du 18 au 29 juin 2026.",
  sections: [
    {
      heading: "Pourquoi seule la station de De Bilt compte-t-elle ?",
      body: [
        "Le KNMI, l’institut météo néerlandais, utilise un seul point de mesure fixe, au centre du pays, pour comparer les années de façon équitable. Il peut donc faire 30 degrés pendant une semaine dans le Limbourg néerlandais sans vague de chaleur nationale. On parle alors souvent de vague de chaleur régionale.",
        "Un **jour d’été** (zomerse dag) est un jour à 25 degrés ou plus, un **jour tropical** (tropische dag) un jour à 30 degrés ou plus. Une vague de chaleur compte donc au moins cinq jours d’été de suite, dont trois jours tropicaux.",
      ],
    },
    {
      heading: "Quelles vagues de chaleur les Pays-Bas ont-ils connues ?",
      body: [
        "Sur les quarante vagues de chaleur officielles depuis 1901, dix-sept ont eu lieu en 2001 ou après. Entre 1950 et 1975, il n’y en a eu aucune.",
        {
          table: {
            caption:
              "Vagues de chaleur officielles à De Bilt. Source : KNMI, liste des vagues de chaleur, au 28 décembre 2026.",
            head: ["Période", "Nombre", "Années"],
            rows: [
              [
                "1901-1950",
                "14",
                "1911 (2), 1922, 1923, 1930, 1936, 1941 (2), 1947 (4), 1948, 1950",
              ],
              [
                "1951-2000",
                "9",
                "1975, 1976, 1982, 1983, 1990, 1994, 1995, 1997, 1999",
              ],
              [
                "2001-2026",
                "17",
                "2001, 2003, 2004, 2005, 2006 (2), 2013, 2015, 2018 (2), 2019 (2), 2020, 2022, 2025 (2), 2026",
              ],
            ],
          },
        },
        {
          list: [
            "**La plus longue :** du 29 juillet au 15 août 1975, 18 jours.",
            "**Le plus de jours tropicaux :** 1976, avec 10 des 17 jours au-dessus de 30 degrés.",
            "**La dernière :** du 18 au 29 juin 2026, avec 36,8 degrés à De Bilt le 26 juin.",
          ],
        },
      ],
    },
    {
      heading:
        "Quelle est la température la plus élevée jamais mesurée aux Pays-Bas ?",
      body: [
        "40,7 degrés, le 25 juillet 2019 à Gilze-Rijen. L’ancien record de 38,6 degrés datait de 1944. En juin 2026, la station du KNMI à Ell a atteint 39,4 degrés. Le 26 juin 2026, le [code rouge](/kennis/code-geel-oranje-rood) a été en vigueur pour la première fois à cause de la chaleur.",
      ],
    },
    {
      heading: "Que faire quand il fait très chaud ?",
      body: [
        "Quand la chaleur persiste, le RIVM, l’institut néerlandais de santé publique, active le plan national chaleur. Ses conseils en bref :",
        {
          list: [
            "Buvez suffisamment, même si vous n’avez pas soif.",
            "Gardez votre logement frais avec des stores ou un ventilateur, et ouvrez les fenêtres quand il fait plus frais dehors.",
            "Faites les efforts physiques avant 12 h ou après 18 h.",
            "Prenez soin des personnes âgées, des malades chroniques et des personnes seules.",
          ],
        },
        "Mal de tête, vertiges, fatigue et grande soif sont des signes qu’une personne a trop chaud. Emmenez-la dans un endroit frais et donnez-lui de l’eau. Si cela ne va pas mieux, appelez le médecin traitant. En cas de danger de mort, appelez le 112.",
        "Cette page n’est pas un avis médical. Pour votre propre situation, consultez le site du RIVM ou demandez à votre médecin.",
      ],
    },
    {
      heading:
        "Y aura-t-il plus de vagues de chaleur avec le changement climatique ?",
      body: [
        "Dans le climat actuel, une chaleur comme celle de fin juin 2026 se produit en juin environ une fois tous les vingt ans. Au début du siècle dernier, elle était presque impossible, selon le KNMI. Vous en lirez plus dans [le changement climatique aux Pays-Bas](/kennis/klimaatverandering-nederland).",
      ],
    },
  ],
  questions: [
    {
      question: "Combien de jours dure au minimum une vague de chaleur ?",
      answer:
        "Cinq jours. Chacun de ces jours, il doit faire 25 degrés ou plus à De Bilt, et au moins trois jours 30 degrés ou plus. Ces trois jours ne doivent pas se suivre.",
    },
    {
      question: "Une vague de chaleur est-elle encore possible en septembre ?",
      answer:
        "Depuis 1901, aucune n’a commencé en septembre. Le début le plus tardif est le 26 août, en 1930. Il y a encore des jours chauds en septembre, mais pas une série de cinq avec trois jours tropicaux.",
    },
    {
      question: "Qu’est-ce que le stress thermique ?",
      answer:
        "C’est la charge que la chaleur impose à votre corps. Elle dépend de la température, mais aussi de l’humidité, du soleil et du vent. Dans l’air humide, la sueur s’évapore moins bien et vous évacuez plus difficilement la chaleur.",
    },
  ],
  sources: [
    {
      label: "KNMI : les vagues de chaleur expliquées (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/hittegolf",
    },
    {
      label: "KNMI : liste des vagues de chaleur depuis 1901 (en néerlandais)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/hittegolven",
    },
    {
      label: "KNMI : l’été 2026 (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
    {
      label:
        "KNMI : la chaleur de juin 2026 et le changement climatique (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/hitte-van-vorige-week-was-zonder-klimaatverandering-vrijwel-onmogelijk-geweest",
    },
    {
      label: "KNMI : la barre des 40 degrés est franchie (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/temperatuur-door-historische-grens-van-40-c",
    },
    {
      label: "RIVM : plan national chaleur (en néerlandais)",
      url: "https://www.rivm.nl/hitte/nationaal-hitteplan",
    },
  ],
});
