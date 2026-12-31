import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Verglas",
  title: "Le verglas : différence avec le grésil, la neige, la grêle",
  description:
    "Le verglas, c’est de la pluie qui gèle dès qu’elle touche le sol. Découvrez comment il se forme, pourquoi il est si glissant et que faire quand il y en a.",
  heading: "Qu’est-ce que le verglas ?",
  answer:
    "Le verglas, c’est de la pluie qui gèle au moment où elle touche le sol. Les gouttes tombent liquides du nuage, mais la route ou le trottoir est à moins de zéro degré. Il se forme alors une fine couche de glace transparente. On la voit à peine, et c’est ce qui la rend si dangereuse.",
  sections: [
    {
      heading: "Comment se forme le verglas ?",
      body: [
        "Le plus souvent à la fin d’une période de gel. De l’air doux arrive, mais il est plus léger et glisse au-dessus de l’air froid. À quelques centaines de mètres du sol, la température est alors positive, tandis qu’il gèle encore en bas.",
        "Les précipitations fondent en pluie dans cette couche chaude, puis tombent sur un sol gelé. La pluie s’y transforme aussitôt en glace.",
      ],
    },
    {
      heading:
        "Quelle différence avec les granules de glace, la grêle et la neige ?",
      body: [
        {
          table: {
            caption: "Formes de précipitations hivernales.",
            head: ["Type", "Qu’est-ce qui tombe ?", "Où cela gèle-t-il ?"],
            rows: [
              ["Verglas", "de la pluie liquide", "au sol"],
              [
                "Granules de glace",
                "des grains de glace transparents",
                "dans l’air, juste au-dessus",
              ],
              [
                "Grêle",
                "des boules de glace dures",
                "en haut d’un nuage d’averse",
              ],
              [
                "Neige",
                "des flocons",
                "dans le nuage, à partir de vapeur d’eau",
              ],
            ],
          },
        },
        "Les granules de glace rebondissent et restent libres sur la route. Le verglas, lui, y colle. Il est donc plus difficile à combattre avec du sel, surtout quand la pluie emporte celui-ci.",
      ],
    },
    {
      heading: "Pourquoi le verglas est-il si difficile à prévoir ?",
      body: [
        "Un demi-degré fait la différence entre une route mouillée et une patinoire. Il faut aussi savoir exactement quelle est l’épaisseur de la couche d’air froid et à quel point le sol est encore froid. Le KNMI, l’institut météo néerlandais, dit donc que le verglas est difficile à prévoir.",
        "Un radar de pluie montre seulement que des précipitations tombent, pas si elles gèlent sur votre trottoir. OpenWeer ne peut pas le montrer non plus. En cas de gel, consultez donc toujours les avertissements du KNMI, ou ceux de l’IRM en Belgique.",
      ],
    },
    {
      heading: "Que faire en cas de verglas ?",
      body: [
        {
          list: [
            "Reportez votre trajet si possible. Après quelques heures de dégel, la plus grande partie de la glace a disparu.",
            "Si vous devez vraiment partir, roulez lentement, gardez une grande distance et freinez en douceur.",
            "Marchez sur l’herbe ou le gravier plutôt que sur les dalles.",
            "Pour l’état des routes aux Pays-Bas, consultez rwsverkeersinfo.nl.",
          ],
        },
      ],
    },
    {
      heading: "Le verglas est-il fréquent ?",
      body: [
        "Un fort verglas est rare aux Pays-Bas, mais pas exceptionnel. Avant celui des 22 et 23 janvier 2026, le KNMI avait donné 34 fois le [code orange ou rouge](/kennis/code-geel-oranje-rood) pour du verglas depuis 2010. Le 23 janvier 2026, le code orange était en vigueur dans le nord.",
        "Dans les médias, presque toute route glissante est « verglacée ». Pour un météorologue, il n’y a verglas que si de la pluie gèle. L’eau qui gèle après une journée humide est un autre phénomène : le regel de l’humidité (opvriezing en néerlandais).",
      ],
    },
  ],
  questions: [
    {
      question: "Peut-il y avoir du verglas quand il fait plus de zéro ?",
      answer:
        "Oui. Un thermomètre mesure l’air à un mètre et demi de hauteur. Le sol peut encore être sous zéro, surtout après quelques jours de gel. Les ponts et les viaducs deviennent souvent glissants en premier.",
    },
    {
      question:
        "Quelle est la différence entre le verglas et les granules de glace ?",
      answer:
        "Avec le verglas, la pluie ne gèle qu’au sol. Pour les granules de glace, les gouttes ont déjà gelé dans l’air et de petits grains de glace transparents tombent.",
    },
    {
      question: "Combien de temps le verglas reste-t-il ?",
      answer:
        "Cela dépend de la vitesse du dégel. Souvent, c’est fini après quelques heures, car l’air doux atteint alors aussi le sol. Si le froid persiste, cela peut durer un jour ou plus.",
    },
  ],
  sources: [
    {
      label: "KNMI : avertissements pour routes glissantes (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/gladheid",
    },
    {
      label:
        "KNMI : le verglas des 22 et 23 janvier 2026 en direct (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/liveblog-gladheid-door-ijzel-22-23-januari-2026",
    },
  ],
});
