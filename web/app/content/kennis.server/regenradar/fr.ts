import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Radar de pluie",
  title: "Radar de pluie : fonctionnement et fiabilité",
  description:
    "Un radar de pluie mesure toutes les cinq minutes où il pleut et fait avancer les averses. Découvrez jusqu’où vous pouvez vous fier à la prévision.",
  heading: "Un radar de pluie est-il fiable ?",
  answer:
    "Le radar montre bien où il pleut maintenant. La prévision est la plus fiable pour la première demi-heure, puis devient vite plus incertaine. Avec une grande zone de pluie calme, vous pouvez regarder environ deux heures en avant. Avec des averses d’été isolées, parfois moins d’une demi-heure : elles naissent et disparaissent en route.",
  sections: [
    {
      heading: "Comment fonctionne un radar de pluie ?",
      body: [
        "Un radar émet des ondes radio. Les gouttes de pluie, la neige et la grêle en renvoient une partie. Le temps que met l’écho donne la distance, sa force indique l’intensité de la pluie.",
        "Le KNMI, l’institut météo néerlandais, a deux de ces radars, à Den Helder et à Herwijnen, et en utilise aussi trois belges et trois allemands. Ensemble, ils donnent toutes les cinq minutes une image de tous les Pays-Bas, avec une valeur par kilomètre carré. OpenWeer utilise ces images.",
      ],
    },
    {
      heading: "Comment naît la prévision pour les deux prochaines heures ?",
      body: [
        "L’ordinateur compare les dernières images, regarde dans quelle direction vont les averses et les fait avancer dans la même direction. C’est ce qu’on appelle la prévision immédiate, ou nowcast. La méthode sait donc où va une averse, mais pas si elle grossit ou disparaît en route.",
      ],
    },
    {
      heading: "Combien de temps à l’avance peut-on se fier au radar ?",
      body: [
        "En 2020, des chercheurs du KNMI et d’autres instituts ont étudié plus de 1 500 épisodes de pluie aux Pays-Bas. Ils ont mesuré au bout de combien de temps la prévision ne ressemblait plus assez à la réalité :",
        {
          table: {
            caption:
              "Durée pendant laquelle un nowcast restait utile, pour la meilleure des quatre méthodes testées. Source : Imhoff et al., 2020.",
            head: ["Durée de la pluie", "Utile jusqu’à environ"],
            rows: [
              ["1 heure", "25 minutes à l’avance"],
              ["3 heures", "40 minutes à l’avance"],
              ["6 heures", "56 minutes à l’avance"],
              ["24 heures", "116 minutes à l’avance"],
            ],
          },
        },
        "En hiver, les erreurs étaient trois fois plus petites que pour les averses d’été. Cette étude ne portait pas sur la prévision d’OpenWeer elle-même. Elle montre toutefois ce que vous pouvez attendre de cette technique.",
      ],
    },
    {
      heading: "Quand le radar se trompe-t-il ?",
      body: [
        {
          list: [
            "**Derrière une forte averse.** Elle affaiblit le signal, et la pluie derrière elle paraît plus faible.",
            "**Avec des nuages bas et de la bruine.** Loin du radar, le faisceau passe au-dessus.",
            "**Avec des échos qui ne sont pas de la pluie,** comme des oiseaux, des éoliennes ou la mer. Le KNMI en filtre la plupart.",
            "**Avec de la pluie qui n’atteint pas le sol.** Dans l’air sec, les gouttes s’évaporent en route.",
          ],
        },
      ],
    },
    {
      heading: "Quand vaut-il mieux ne pas utiliser OpenWeer ?",
      body: [
        "OpenWeer est fait pour des questions comme : puis-je rentrer au sec maintenant ? Il ne convient pas pour ceci :",
        {
          list: [
            "**Votre sécurité par temps dangereux.** Suivez les [avertissements du KNMI](/kennis/code-geel-oranje-rood) et les secours.",
            "**Naviguer, voler ou travailler en hauteur.** Il existe des bulletins spéciaux pour cela.",
            "**Une date dans quelques semaines.** Nous ne donnons pas de prévision au-delà de huit jours, car elle n’est pas fiable.",
            "**Les routes glissantes ou l’orage.** Ce radar ne les montre pas.",
          ],
        },
      ],
    },
  ],
  questions: [
    {
      question: "Pourquoi pleut-il alors que le radar indique un temps sec ?",
      answer:
        "Le plus souvent, c’est une légère bruine de nuages bas, au-dessus desquels passe le faisceau du radar. Une averse a aussi pu se former après la dernière image. Celle-ci date toujours de quelques minutes.",
    },
    {
      question: "Pourquoi les radars de pluie diffèrent-ils entre eux ?",
      answer:
        "La plupart des radars néerlandais utilisent les mêmes mesures du KNMI. La différence tient à la prévision, aux couleurs et au seuil minimal : un site montre aussi la pluie très faible, l’autre non.",
    },
    {
      question: "Que représente 1 millimètre de pluie ?",
      answer:
        "Un millimètre de pluie, c’est un litre d’eau sur un mètre carré. Avec 1 millimètre en une heure, vous êtes mouillé peu à peu. À partir de 25 millimètres en une heure, le KNMI parle de pluie torrentielle.",
    },
  ],
  sources: [
    {
      label: "KNMI : les averses encore plus faciles à suivre (en néerlandais)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/regenbuien-nu-nog-beter-te-volgen",
    },
    {
      label:
        "Imhoff et al. (2020) : étude du nowcasting sur 1 533 épisodes de pluie (en anglais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/publicatie/spatial-and-temporal-evaluation-of-radar-rainfall-nowcasting-techniques-on-1-533-events",
    },
    {
      label: "KNMI : les précipitations extrêmes (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/extreme-neerslag",
    },
  ],
});
