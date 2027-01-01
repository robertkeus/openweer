import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Température ressentie",
  title: "Température ressentie avec le vent : tableau",
  description:
    "Par 0 °C et 20 km/h de vent, on ressent −5. Cherchez dans le tableau quel froid vous ressentez et lisez comment OpenWeer calcule la valeur « Ressenti ».",
  heading: "Pourquoi 0 °C donne-t-il parfois une sensation de −5 ?",
  answer:
    "Par 0 °C et un vent de 20 kilomètres par heure, on ressent −5 degrés dehors. Le vent emporte la fine couche d’air chaud le long de la peau. Vous perdez alors plus vite votre chaleur. La température ressentie indique à quelle température vous vous refroidiriez aussi vite sans vent.",
  sections: [
    {
      heading: "Comment lire le tableau ?",
      body: [
        "Cherchez la température de l’air en haut et la vitesse moyenne du vent à gauche. Là où la colonne et la ligne se croisent, vous lisez le froid ressenti. Une courte [rafale](/kennis/windkracht) peut être plus forte que la moyenne.",
        {
          table: {
            caption:
              "Température ressentie en degrés, arrondie à l’unité. Source : KNMI.",
            head: ["Vent", "5 °C", "0 °C", "−5 °C"],
            rows: [
              ["10 km/h", "3", "−3", "−9"],
              ["20 km/h", "1", "−5", "−12"],
              ["30 km/h", "0", "−6", "−13"],
              ["45 km/h", "−1", "−8", "−15"],
            ],
          },
        },
        "Supposons qu’il fasse 5 °C. Dans une rue où le vent souffle à 10 km/h, on ressent 3 degrés. Sur une digue ouverte avec 30 km/h de vent, on ressent 0 degré à la même température.",
      ],
    },
    {
      heading: "Comment le KNMI fait-il ce calcul ?",
      body: [
        "En hiver, le KNMI, l’institut météo néerlandais, utilise la formule JAG/TI. Elle prend la température de l’air à 1,5 mètre de hauteur et la vitesse moyenne du vent à 10 mètres. Elle estime la chaleur que perd un adulte qui marche.",
        "La chaleur du soleil ne compte pas. Si vous marchez au soleil ou si vous êtes à l’abri derrière un mur, vous pouvez donc avoir plus chaud.",
      ],
    },
    {
      heading: "Où trouver « Ressenti » ?",
      body: [
        "[Cherchez votre lieu sur le radar](/?zoek). Dans les mesures actuelles, la température est affichée en grand. À côté, **Ressenti** indique la chaleur ou le froid que l’on ressent.",
        "À 10 °C ou moins et avec un vent de plus de 1,34 mètre par seconde, OpenWeer utilise la formule d’hiver. À partir de 26 °C, l’humidité de l’air compte aussi si elle est connue. Entre ces températures, les deux chiffres sont identiques.",
      ],
    },
  ],
  questions: [
    {
      question: "Peut-on mesurer la température ressentie ?",
      answer:
        "Un thermomètre mesure la chaleur de l’air. La température ressentie est un calcul. En hiver, il faut aussi connaître la vitesse moyenne du vent.",
    },
    {
      question: "Gèle-t-il quand on ressent −1 degré ?",
      answer:
        "Pas forcément. Par 5 °C et 45 km/h de vent, on ressent −1 degré, mais l’air reste à 5 °C. La température ressentie ne dit pas non plus si la route est gelée.",
    },
    {
      question: "Quand le KNMI avertit-il du froid ?",
      answer:
        "À partir d’une température ressentie de −15 degrés ou moins, le KNMI peut donner un avertissement. Sa décision et la couleur dépendent des conséquences attendues.",
    },
  ],
  sources: [
    {
      label: "KNMI sur la température ressentie en hiver (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/gevoelstemperatuur-in-de-winter",
    },
    {
      label: "KNMI, formule et tableau complet (pdf, en néerlandais)",
      url: "https://cdn.knmi.nl/system/ckeditor_assets/attachments/65/gevoelstemperatuur.pdf",
    },
    {
      label: "KNMI sur les avertissements de froid (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/kou",
    },
    {
      label: "Le calcul de « Ressenti » par OpenWeer, dans le code source",
      url: "https://github.com/robertkeus/OpenRainRadar/blob/main/api/src/openweer/api/routes/weather.py",
    },
  ],
});
