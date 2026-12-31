import { translated } from "../article";
import { nl } from "./nl";

export const fr = translated(nl, {
  name: "Orage",
  title: "Orage : formation, distance et bons réflexes",
  description:
    "Comment naît un orage, comment calculer sa distance et où êtes-vous à l’abri ? Avec la règle des trois secondes par kilomètre et les chiffres du KNMI.",
  heading: "Comment naît un orage et quand est-il dangereux ?",
  answer:
    "Un orage naît quand de l’air chaud et humide monte vite et forme de hauts nuages d’averse. Une différence de charge électrique y apparaît, puis se décharge en éclair. Si vous entendez le tonnerre dans les dix secondes, l’orage est à moins de trois kilomètres environ, donc dangereusement proche.",
  sections: [
    {
      heading: "À quelle distance se trouve l’orage ?",
      body: [
        "Comptez les secondes entre l’éclair et le tonnerre et divisez par trois. Vous avez la distance en kilomètres. On voit la lumière aussitôt, mais le son met environ trois secondes pour parcourir un kilomètre.",
        {
          table: {
            caption: "Des secondes aux kilomètres.",
            head: ["Secondes après l’éclair", "Distance"],
            rows: [
              ["3", "environ 1 km"],
              ["10", "un peu plus de 3 km : dangereusement proche"],
              ["15", "environ 5 km"],
              ["30", "environ 10 km"],
            ],
          },
        },
        "Un orage peut vite se rapprocher. N’attendez donc pas d’en être à dix secondes et rentrez à temps. Sur [le radar de pluie](/), vous voyez dans quelle direction il se déplace.",
      ],
    },
    {
      heading: "Où êtes-vous à l’abri pendant un orage ?",
      body: [
        {
          list: [
            "**À l’abri :** dans une maison ou un autre bâtiment, dans une voiture fermée ou une caravane métallique. Le métal conduit le courant autour de vous jusqu’au sol.",
            "**Pas à l’abri :** sous un arbre, sur l’eau ou en plein champ.",
          ],
        },
        "Aux Pays-Bas, la foudre tue en moyenne une à deux personnes par an.",
      ],
    },
    {
      heading: "D’où viennent l’éclair et le tonnerre ?",
      body: [
        "Un orage a besoin d’air chaud et humide qui monte vite. En été, les nuages d’orage peuvent atteindre quinze kilomètres de haut. L’air qui monte et qui descend répartit des charges à différents endroits du nuage.",
        "Quand la différence devient trop grande, une étincelle jaillit : l’éclair. Il rend l’air autour de lui brûlant en un instant. L’air se dilate si vite que vous entendez une détonation : le tonnerre.",
        "Un orage rafraîchit aussi l’air. La température peut baisser de 10 à 15 degrés en moins d’une demi-heure.",
      ],
    },
    {
      heading: "Quand et où y a-t-il le plus d’orages ?",
      body: [
        "Environ 95 pour cent des décharges ont lieu pendant la moitié estivale de l’année. Selon le KNMI, le nombre de jours d’orage sur 1971-2000 allait d’un peu plus de vingt dans le nord-est des Pays-Bas à environ 34 dans le sud-ouest du Brabant.",
      ],
    },
    {
      heading: "Quand le KNMI avertit-il ?",
      body: [
        "Avec un code jaune pour orages, le KNMI attend des rafales dès 60 kilomètres par heure, 30 millimètres de pluie en une heure ou de la grêle jusqu’à 2 centimètres. À partir du code orange, il s’agit de rafales dès 75 kilomètres par heure, de 50 millimètres en une heure ou de grêlons plus gros. Vous en lirez plus dans [codes jaune, orange et rouge](/kennis/code-geel-oranje-rood).",
      ],
    },
    {
      heading: "Peut-on prévoir un orage ?",
      body: [
        "En partie. On sait souvent un ou deux jours à l’avance si un orage est possible. Mais on ne voit que peu avant si votre village sera touché. Les averses d’été se forment et disparaissent vite, ce qui les rend aussi [difficiles à suivre au radar](/kennis/regenradar).",
        "OpenWeer montre la pluie, pas la foudre. Une tache foncée sur le radar est une forte averse, mais elle ne dit pas s’il y a de l’orage.",
      ],
    },
  ],
  questions: [
    {
      question: "Combien de secondes entre l’éclair et le tonnerre ?",
      answer:
        "Environ trois secondes par kilomètre de distance. À neuf secondes, l’orage est donc à environ trois kilomètres.",
    },
    {
      question: "Peut-il y avoir de l’orage en hiver ?",
      answer:
        "Oui, mais c’est moins fréquent. Environ 95 pour cent des décharges ont lieu pendant la moitié estivale de l’année.",
    },
  ],
  sources: [
    {
      label: "KNMI : avertissements pour orages (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/onweersbuien",
    },
    {
      label: "KNMI : fiche sur les orages (pdf, en néerlandais)",
      url: "https://cdn.knmi.nl/knmi/pdf/bibliotheek/weerbrochures/FS_Onweer.pdf",
    },
    {
      label: "KNMI : comment naissent les avertissements (en néerlandais)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-waarschuwingen",
    },
  ],
});
