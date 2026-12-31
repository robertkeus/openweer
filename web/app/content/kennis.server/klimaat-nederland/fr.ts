import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Le climat des Pays-Bas",
  title: "Climat des Pays-Bas : température et pluie par mois",
  description:
    "Fait-il chaud, humide, ensoleillé aux Pays-Bas ? Moyennes par mois à De Bilt sur 1991-2020, écarts entre régions et différence entre temps et climat.",
  heading: "Quel est le climat des Pays-Bas ?",
  answer:
    "Les Pays-Bas ont un climat océanique tempéré : des hivers doux, des étés frais et de la pluie toute l’année. À De Bilt, au centre du pays, il a fait en moyenne 10,5 degrés de 1991 à 2020, avec environ 855 millimètres de pluie par an. Juillet est le mois le plus chaud, avril le plus sec.",
  sections: [
    {
      heading: "Quelle température et combien de pluie chaque mois ?",
      body: [
        "Le tableau montre ce qui est normal à De Bilt, au milieu du pays. Normal signifie ici : la moyenne des trente années de 1991 à 2020. Un mois donné peut s’en écarter nettement.",
        {
          table: {
            caption:
              "Moyennes mensuelles à De Bilt, 1991-2020. Calculées par OpenWeer à partir des valeurs quotidiennes du KNMI.",
            head: ["Mois", "Moyenne", "Le jour", "La nuit", "Pluie", "Soleil"],
            rows: [
              ["Janvier", "3,6 °C", "6,1 °C", "0,9 °C", "71 mm", "67 heures"],
              ["Février", "3,9 °C", "7,0 °C", "0,7 °C", "63 mm", "90 heures"],
              ["Mars", "6,5 °C", "10,5 °C", "2,4 °C", "58 mm", "139 heures"],
              ["Avril", "9,9 °C", "14,8 °C", "4,5 °C", "42 mm", "189 heures"],
              ["Mai", "13,4 °C", "18,3 °C", "8,0 °C", "59 mm", "217 heures"],
              ["Juin", "16,1 °C", "20,9 °C", "10,8 °C", "71 mm", "207 heures"],
              [
                "Juillet",
                "18,2 °C",
                "23,1 °C",
                "13,0 °C",
                "85 mm",
                "214 heures",
              ],
              ["Août", "17,8 °C", "22,9 °C", "12,5 °C", "84 mm", "196 heures"],
              [
                "Septembre",
                "14,7 °C",
                "19,5 °C",
                "10,0 °C",
                "78 mm",
                "153 heures",
              ],
              [
                "Octobre",
                "10,9 °C",
                "14,8 °C",
                "7,1 °C",
                "81 mm",
                "119 heures",
              ],
              ["Novembre", "7,0 °C", "9,9 °C", "3,9 °C", "80 mm", "67 heures"],
              ["Décembre", "4,2 °C", "6,7 °C", "1,6 °C", "84 mm", "56 heures"],
            ],
            rainColumn: 4,
          },
        },
        "Ce qui frappe : l’été n’est pas sec. En juillet et en août, il tombe en moyenne autant de pluie qu’en décembre. La différence est dans la manière. En hiver, il pleut longtemps et doucement ; en été, brièvement et fort.",
      ],
    },
    {
      heading:
        "Où fait-il le plus chaud, le plus humide et le plus ensoleillé ?",
      body: [
        "Les écarts dans le pays sont faibles, mais on les remarque. La mer sert de tampon : sur la côte, les étés sont plus frais et les hivers plus doux que dans l’est.",
        {
          table: {
            caption:
              "Moyennes annuelles, 1991-2020. Calculées par OpenWeer à partir des valeurs quotidiennes du KNMI.",
            head: [
              "Station",
              "Température",
              "Pluie",
              "Soleil",
              "Jours d’été",
              "Jours de gel",
            ],
            rows: [
              ["De Kooy", "10,5 °C", "787 mm", "1888 heures", "11", "35"],
              ["Leeuwarden", "9,9 °C", "829 mm", "1789 heures", "15", "51"],
              ["Eelde", "9,8 °C", "805 mm", "1683 heures", "24", "63"],
              ["Twente", "10,1 °C", "784 mm", "1685 heures", "32", "67"],
              ["Schiphol", "10,6 °C", "850 mm", "1780 heures", "22", "43"],
              ["De Bilt", "10,5 °C", "855 mm", "1715 heures", "28", "53"],
              ["Rotterdam", "10,7 °C", "882 mm", "1752 heures", "24", "47"],
              ["Vlissingen", "11,2 °C", "759 mm", "1887 heures", "17", "20"],
              ["Eindhoven", "10,7 °C", "749 mm", "1732 heures", "37", "58"],
              ["Maastricht", "10,7 °C", "757 mm", "1696 heures", "36", "51"],
            ],
            rainColumn: 2,
          },
        },
        "Un **jour d’été** est un jour à 25 degrés ou plus. Un **jour de gel** est un jour où il gèle à un moment des 24 heures. Eindhoven a plus de trois fois plus de jours d’été que De Kooy, près de Den Helder, à la pointe nord-ouest. Vlissingen (Flessingue), sur la côte sud-ouest, compte le moins de jours de gel.",
      ],
    },
    {
      heading: "Quelle est la différence entre le temps et le climat ?",
      body: [
        "Le **temps**, c’est ce que vous voyez dehors maintenant : une averse, un après-midi chaud, une tempête. Le **climat**, c’est le temps moyen sur une longue période, en général trente ans, avec tout ce qui s’y produit normalement.",
        "Un seul hiver froid en dit donc peu sur le climat, et un seul été chaud non plus. Le climat ne change que si la moyenne se déplace sur des dizaines d’années. C’est ce qui se passe aux Pays-Bas : lisez-en plus sur [le changement climatique aux Pays-Bas](/kennis/klimaatverandering-nederland).",
      ],
    },
    {
      heading: "Quelles ont été les années les plus extrêmes ?",
      body: [
        {
          list: [
            "**Année la plus froide :** 1963, avec 7,9 degrés en moyenne à De Bilt.",
            "**Année la plus humide :** 1998, avec 1239,6 millimètres.",
            "**Année la plus sèche :** 1921, avec 387,3 millimètres.",
            "**Année la plus ensoleillée :** 2022, avec 2208,7 heures de soleil.",
          ],
        },
        "Les dix années les plus chaudes depuis 1901 datent toutes de 2006 ou après.",
      ],
    },
    {
      heading: "Que ne dit pas ce tableau ?",
      body: [
        "Une moyenne n’est pas une prévision. Qu’il fasse normalement 23 degrés en juillet ne dit rien de votre samedi. Pour cela, regardez [le radar et les prévisions](/).",
        "Ces chiffres ne permettent pas non plus de lire une tendance. Les lieux de mesure et les instruments ont changé au fil des ans, et le KNMI déconseille donc d’utiliser ces valeurs quotidiennes de cette façon.",
      ],
    },
  ],
  questions: [
    {
      question: "Quel est le mois le plus humide aux Pays-Bas ?",
      answer:
        "À De Bilt, c’est en juillet qu’il pleut le plus en moyenne : 85 millimètres sur 1991-2020. Août et décembre suivent de près avec 84 millimètres. Avril est le mois le plus sec avec 42 millimètres.",
    },
    {
      question: "Combien de jours tropicaux par an aux Pays-Bas ?",
      answer:
        "À De Bilt, il y en a eu en moyenne cinq par an sur 1991-2020. Un jour tropical est un jour à 30 degrés ou plus. À l’été 2026, De Bilt en a compté onze.",
    },
    {
      question: "Combien de jours par an pleut-il aux Pays-Bas ?",
      answer:
        "Il tombe au moins 1 millimètre de pluie à De Bilt environ 132 jours par an, en moyenne sur 1991-2020. C’est un peu plus d’un jour sur trois.",
    },
  ],
  sources: [
    {
      label: "KNMI : valeurs quotidiennes des stations (en néerlandais)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/daggegevens",
    },
    {
      label: "KNMI : liste des extrêmes annuels (en néerlandais)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/jaarextremen/jaar",
    },
    {
      label: "KNMI : l’été 2026 (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
    {
      label: "KNMI : les jours tropicaux (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/tropische-dagen",
    },
  ],
});
