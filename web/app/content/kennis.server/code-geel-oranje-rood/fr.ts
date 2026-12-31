import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Code jaune, orange et rouge",
  title: "Codes jaune, orange et rouge aux Pays-Bas : le sens",
  description:
    "Que signifient les codes jaune, orange et rouge du KNMI ? Pour quel vent, pluie, chaleur, brouillard ou neige ils valent, qui les décide et que faire.",
  heading: "Que signifient les codes jaune, orange et rouge ?",
  answer:
    "Le KNMI, l’institut météo néerlandais, avertit d’un temps dangereux avec des codes de couleur. Code jaune : un temps dangereux est possible, soyez attentif. Code orange : le risque est grand et les conséquences aussi, préparez-vous. Code rouge : le temps peut perturber la société, agissez et suivez les consignes.",
  sections: [
    {
      heading: "Quel code pour quel temps ?",
      body: [
        "Le KNMI se sert de seuils indicatifs. Voici les principaux :",
        {
          table: {
            caption:
              "Seuils du KNMI par type de temps. L’orange et le rouge ont les mêmes limites ; les conséquences attendues décident lequel des deux s’applique.",
            head: ["Temps", "Code jaune", "Code orange ou rouge"],
            rows: [
              [
                "Rafales",
                "dès 75 km/h",
                "dès 100 km/h (120 sur la côte en hiver)",
              ],
              ["Pluie", "50 mm en 24 heures", "plus de 75 mm en 24 heures"],
              [
                "Orage",
                "rafales dès 60 km/h ou 30 mm en une heure",
                "rafales dès 75 km/h ou 50 mm en une heure",
              ],
              [
                "Neige",
                "jusqu’à 5 cm en 6 heures",
                "dès 5 cm en 6 heures ou 3 cm en une heure",
              ],
              [
                "Brouillard",
                "visibilité sous 200 mètres",
                "visibilité sous 10 mètres",
              ],
              [
                "Chaleur",
                "plan national chaleur actif ou un jour à 35 °C",
                "trois jours à 34 °C, deux jours à 36 °C ou un jour à 38 °C",
              ],
              ["Froid", "ressenti de −15 °C", "ressenti de −20 °C"],
            ],
          },
        },
        "En hiver, le seuil du code jaune est plus élevé sur la côte : des rafales dès 90 kilomètres par heure. Les habitants et les bâtiments y sont habitués à plus de vent.",
      ],
    },
    {
      heading:
        "Quelle est la différence entre le code orange et le code rouge ?",
      body: [
        "Ce n’est pas le temps lui-même, mais ses conséquences. La même tempête en a davantage un lundi matin chargé qu’une nuit de dimanche. En cas de [verglas](/kennis/ijzel) à l’heure de pointe, tout le pays peut être bloqué.",
        "Le KNMI discute donc d’abord des conséquences avec une équipe spéciale, le Weer Impact Team. Les 26 et 27 juin 2026, le code rouge a été donné pour la première fois pour la [chaleur](/kennis/hittegolf).",
      ],
    },
    {
      heading: "Pour quelle zone et combien de temps à l’avance ?",
      body: [
        "Le KNMI avertit jusqu’à 48 heures à l’avance. Depuis novembre 2026, un avertissement ne doit plus couvrir une province entière. La zone suit désormais le temps qu’il fait. Moins de gens reçoivent ainsi un avertissement qui ne les concerne pas.",
      ],
    },
    {
      heading: "Que faire pour chaque code ?",
      body: [
        {
          list: [
            "**Code jaune :** soyez attentif. Regardez l’état de la route avant de partir, surtout à vélo ou avec une remorque.",
            "**Code orange :** préparez-vous. Adaptez vos plans et attachez les objets qui traînent au jardin.",
            "**Code rouge :** agissez. Ne prenez pas la route si ce n’est pas nécessaire et suivez les consignes des autorités et des secours.",
          ],
        },
      ],
    },
    {
      heading: "Où trouver les avertissements en cours ?",
      body: [
        "Auprès du KNMI lui-même, sur knmi.nl. OpenWeer montre le radar de pluie et les prévisions, mais pas d’avertissements. N’utilisez donc pas OpenWeer pour savoir si un code est en vigueur.",
      ],
    },
  ],
  questions: [
    {
      question: "Faut-il rester chez soi en cas de code rouge ?",
      answer:
        "Un code rouge est un avertissement, pas une interdiction. Il est vivement conseillé de ne pas prendre la route si ce n’est pas nécessaire. Les autorités peuvent en revanche prendre d’autres mesures, et celles-ci sont obligatoires.",
    },
    {
      question: "Faut-il aller travailler en cas de code orange ou rouge ?",
      answer:
        "Le code de couleur ne règle pas cette question. Parlez-en à votre employeur et regardez ce que dit votre contrat ou votre convention collective sur le travail par temps dangereux.",
    },
    {
      question: "Existe-t-il aussi un code vert ?",
      answer:
        "Oui. Le code vert signifie qu’aucun avertissement n’est en vigueur. Il peut toujours pleuvoir ou venter, mais pas au point de devenir dangereux pour beaucoup de gens.",
    },
  ],
  sources: [
    {
      label: "KNMI : comment naissent les avertissements (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-waarschuwingen",
    },
    {
      label: "KNMI : avertissements pour les rafales (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/windstoten",
    },
    {
      label: "KNMI : l’été 2026 (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
  ],
});
