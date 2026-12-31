import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "L’effet de serre",
  title: "Effet de serre : comment il fonctionne et ce qui change",
  description:
    "Sans effet de serre, il ferait -18 degrés en moyenne sur Terre. Voici comment les gaz à effet de serre retiennent la chaleur et combien de CO2 contient l’air.",
  heading: "Comment fonctionne l’effet de serre ?",
  answer:
    "Le soleil chauffe la Terre, qui renvoie ensuite cette chaleur. Les gaz à effet de serre présents dans l’air, comme la vapeur d’eau et le CO2, en retiennent une partie. Il fait donc environ 15 degrés en moyenne sur Terre, au lieu de 18 degrés sous zéro. Plus il y a de gaz, plus la chaleur reste.",
  sections: [
    {
      heading: "L’effet de serre est-il mauvais ?",
      body: [
        "Non, l’effet de serre naturel rend la vie possible sur Terre. Sans lui, il ferait en moyenne 33 degrés de moins ici.",
        "Le problème, c’est qu’il se renforce. Depuis l’essor de l’industrie, l’être humain a ajouté beaucoup de gaz à effet de serre en peu de temps. La chaleur retenue en plus réchauffe la Terre.",
      ],
    },
    {
      heading: "Quels sont les gaz à effet de serre ?",
      body: [
        "Les principaux gaz qui augmentent à cause de l’être humain sont le CO2, le méthane et le protoxyde d’azote. Les chiffres sont des moyennes mondiales.",
        {
          table: {
            caption:
              "Gaz à effet de serre dans l’air en 2025. Source : Organisation météorologique mondiale (OMM), octobre 2026.",
            head: ["Gaz", "Quantité", "Par rapport à 1750"],
            rows: [
              ["CO2 (dioxyde de carbone)", "426,8 ppm", "153 %"],
              ["CH4 (méthane)", "1948 ppb", "267 %"],
              ["N2O (protoxyde d’azote)", "339,1 ppb", "126 %"],
            ],
          },
        },
        "**Ppm** signifie parties par million : sur un million de particules d’air, près de 427 sont du CO2. **Ppb** signifie parties par milliard. Cela paraît peu, mais le reste de l’air, surtout l’azote et l’oxygène, ne retient pas la chaleur.",
      ],
    },
    {
      heading: "Et la vapeur d’eau ?",
      body: [
        "La vapeur d’eau est responsable de près des deux tiers de l’effet de serre naturel. Elle n’est pourtant pas la cause du réchauffement. La quantité de vapeur d’eau dans l’air dépend de la température : l’air chaud peut en contenir davantage.",
        "La vapeur d’eau renforce donc ce qui se passe déjà. Quand le CO2 fait monter la température, il y a plus de vapeur d’eau dans l’air, et celle-ci retient encore un peu plus de chaleur.",
      ],
    },
    {
      heading: "À quelle vitesse la quantité de CO2 augmente-t-elle ?",
      body: [
        "De plus en plus vite. Dans les années soixante, elle augmentait en moyenne de 0,8 ppm par an. Entre 2011 et 2020, c’était 2,4 ppm par an. De 2024 à 2025, la hausse a été de 2,8 ppm.",
        "Le CO2 reste longtemps dans l’air. Quand les émissions baissent, la quantité continue donc d’abord d’augmenter, mais plus lentement. Vous lirez ce que cela signifie pour les Pays-Bas dans [le changement climatique aux Pays-Bas](/kennis/klimaatverandering-nederland).",
      ],
    },
  ],
  questions: [
    {
      question:
        "Quelle est la différence entre l’effet de serre et le changement climatique ?",
      answer:
        "L’effet de serre, ce sont des gaz dans l’air qui retiennent la chaleur. Il a toujours existé. Le changement climatique en est la conséquence quand cet effet se renforce, parce que des gaz à effet de serre s’ajoutent.",
    },
    {
      question:
        "Le trou dans la couche d’ozone a-t-il un lien avec l’effet de serre ?",
      answer:
        "Ce sont deux choses différentes. La couche d’ozone arrête les rayons UV nocifs du soleil. L’effet de serre concerne la chaleur que la Terre renvoie elle-même.",
    },
    {
      question: "Combien de CO2 y a-t-il dans l’air ?",
      answer:
        "En 2025, la moyenne mondiale était de 426,8 ppm, selon l’OMM. C’est 153 pour cent de la quantité présente vers 1750, donc plus de la moitié en plus.",
    },
  ],
  sources: [
    {
      label: "KNMI : l’effet de serre expliqué (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/broeikaseffect",
    },
    {
      label:
        "KNMI : comment les gaz à effet de serre réchauffent-ils la Terre ? (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/hoe-warmen-broeikasgassen-de-aarde-op",
    },
    {
      label: "KNMI : la vapeur d’eau, un gaz à effet de serre (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/broeikasgas-waterdamp/",
    },
    {
      label: "OMM : nouveau record pour les gaz à effet de serre (en anglais)",
      url: "https://wmo.int/media/press-release/greenhouse-gas-levels-once-again-reach-record-high",
    },
  ],
});
