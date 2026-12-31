import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Force du vent",
  title: "Force du vent : l’échelle de Beaufort en km/h",
  description:
    "Combien de kilomètres par heure font 5 ou 8 Beaufort ? L’échelle de Beaufort avec les vitesses, les effets dehors et la différence entre vent et rafales.",
  heading: "Que signifie une force du vent de 1 à 12 ?",
  answer:
    "La force du vent indique sa puissance sur l’échelle de Beaufort, de 0 (calme) à 12 (ouragan). 5 Beaufort, c’est 29 à 38 kilomètres par heure : on le sent bien à vélo. Aux Pays-Bas, on parle de tempête à partir de 9 Beaufort, soit 75 kilomètres par heure ou plus.",
  sections: [
    {
      heading: "À combien de kilomètres par heure correspond chaque force ?",
      body: [
        {
          table: {
            caption:
              "L’échelle de Beaufort. Source : KNMI, l’institut météo néerlandais.",
            head: ["Force", "Nom", "Km par heure", "Ce que vous remarquez"],
            rows: [
              ["0", "calme", "0-1", "la fumée monte tout droit"],
              [
                "1",
                "très légère brise",
                "1-5",
                "la fumée montre d’où vient le vent",
              ],
              [
                "2",
                "légère brise",
                "6-11",
                "vous sentez le vent sur le visage",
              ],
              ["3", "petite brise", "12-19", "la poussière s’envole"],
              ["4", "jolie brise", "20-28", "vos cheveux s’emmêlent"],
              ["5", "bonne brise", "29-38", "les poubelles se renversent"],
              [
                "6",
                "vent frais",
                "39-49",
                "un parapluie est difficile à tenir",
              ],
              ["7", "grand frais", "50-61", "rouler à vélo est difficile"],
              ["8", "coup de vent", "62-74", "avancer est très difficile"],
              ["9", "fort coup de vent", "75-88", "des tuiles s’envolent"],
              ["10", "tempête", "89-102", "des adultes sont renversés"],
              [
                "11",
                "violente tempête",
                "103-117",
                "gros dégâts dans les bois",
              ],
              ["12", "ouragan", "plus de 117", "dévastation"],
            ],
          },
        },
      ],
    },
    {
      heading: "Quelle est la différence entre le vent et les rafales ?",
      body: [
        "La force du vent est une moyenne sur dix minutes. Une **rafale** est une pointe brève et peut être bien plus forte. Le KNMI parle de rafales dès 50 kilomètres par heure et de rafales très violentes au-delà de 100.",
        "Pour les dégâts et les accidents, ce sont surtout les rafales qui comptent. Les [avertissements du KNMI](/kennis/code-geel-oranje-rood) portent donc sur les rafales et non sur la force du vent.",
      ],
    },
    {
      heading: "Quand parle-t-on de tempête ?",
      body: [
        "Aux Pays-Bas, à partir de 9 Beaufort, si la moyenne sur une heure entière est aussi élevée. À 10 Beaufort, on parle de forte tempête (zware storm). La dernière sur la liste du KNMI date du 27 novembre 2024 : la tempête Conall, avec 10 Beaufort et des rafales jusqu’à 130 kilomètres par heure sur l’île de Vlieland.",
        "Pendant la tempête Poly, le 5 juillet 2023, IJmuiden a atteint 11 Beaufort et des rafales de 148 kilomètres par heure.",
      ],
    },
    {
      heading: "Pourquoi y a-t-il plus de vent au bord de la mer ?",
      body: [
        "Au-dessus de l’eau, presque rien ne freine le vent. Sur terre, les arbres, les maisons et les collines le font. Sur la côte, le vent est donc souvent plus fort d’un ou deux Beaufort qu’à l’intérieur des terres. Pour un événement au bord de la mer, comme [Concert at Sea](/evenement/concert-at-sea), pensez donc à regarder aussi le vent.",
      ],
    },
  ],
  questions: [
    {
      question: "Combien de km/h font 6 Beaufort ?",
      answer:
        "6 Beaufort, c’est 39 à 49 kilomètres par heure. On parle de vent frais. Tenir un parapluie devient alors difficile.",
    },
    {
      question: "Peut-on faire du vélo par 7 Beaufort ?",
      answer:
        "C’est possible, mais difficile : 7 Beaufort, c’est 50 à 61 kilomètres par heure. Méfiez-vous surtout des rafales de côté, par exemple quand vous sortez de derrière un bâtiment ou un camion.",
    },
    {
      question:
        "Comment convertir des mètres par seconde en kilomètres par heure ?",
      answer:
        "Multipliez par 3,6. Un vent de 10 mètres par seconde fait donc 36 kilomètres par heure, soit 5 Beaufort.",
    },
  ],
  sources: [
    {
      label: "KNMI : l’échelle de Beaufort (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/windschaal-van-beaufort",
    },
    {
      label: "KNMI : avertissements pour les rafales (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/windstoten",
    },
    {
      label: "KNMI : liste des fortes tempêtes (en néerlandais)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/zwarestormen",
    },
  ],
});
