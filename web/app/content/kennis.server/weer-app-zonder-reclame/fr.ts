import { translated } from "../article";
import { nl } from "./nl";
import { SOURCE_URLS } from "./sources";

export const fr = translated(nl, {
  name: "Applis météo sans publicité",
  title: "Appli météo sans publicité : les options gratuites",
  description:
    "Quelles applis météo sont gratuites et sans publicité ? IRM, KNMI, Yr, Weawow et OpenWeer comparées, avec le prix de Buienradar sans pub et nos limites.",
  heading: "Quelles applis météo n’ont pas de publicité ?",
  answer:
    "En Belgique, l’appli de l’IRM est gratuite et sans publicité ; son radar prévoit la pluie trois heures à l’avance. Aux Pays-Bas, le KNMI en propose une aussi. Yr, Weawow et OpenWeer sont également gratuites et sans publicité. Buienradar sans publicité coûte 6,99 € par an. À savoir : OpenWeer, c’est nous.",
  sections: [
    {
      heading: "Quelles applis sont gratuites et sans publicité ?",
      body: [
        "Ces cinq applis ne coûtent rien et n’affichent pas de publicité :",
        {
          table: {
            caption:
              "Applis météo gratuites sans publicité. Vérifié le 1er janvier 2027.",
            head: ["Appli", "Pour où", "Pluie à l’avance"],
            rows: [
              ["KNMI", "Pays-Bas", "2 heures"],
              ["IRM", "Belgique", "3 heures"],
              ["Yr", "Monde entier", "90 minutes"],
              ["Weawow", "Monde entier", "Selon la source météo"],
              [
                "OpenWeer",
                "Pays-Bas, Belgique, Allemagne et Royaume-Uni (site web)",
                "2 heures",
              ],
            ],
          },
        },
        "Le KNMI et l’IRM sont les services météo des Pays-Bas et de la Belgique. Yr est l’appli de la radio-télévision et du service météo norvégiens ; elle précise qu’il peut y avoir moins de données hors de Norvège. Weawow reçoit des dons. OpenWeer, c’est nous, avec un code source ouvert.",
      ],
    },
    {
      heading: "Combien coûte Buienradar sans publicité ?",
      body: [
        "Votre appli vous plaît et seule la publicité vous gêne ? Vous pouvez souvent payer pour l’enlever :",
        {
          table: {
            caption:
              "Prix sans publicité selon l’App Store et Weerplaza, au 1er janvier 2027.",
            head: ["Appli ou site", "Prix"],
            rows: [
              ["Buienradar", "6,99 € par an"],
              ["Buienalarm", "à partir de 1,99 €"],
              ["Weerplaza (le site web seulement)", "3,49 € par an"],
              ["WetterOnline (Allemagne)", "9,99 € par an"],
              ["Met Office (Royaume-Uni)", "7,99 £ par an"],
            ],
          },
        },
        "L’appli allemande WarnWetter n’a pas de publicité. Les alertes sont gratuites. Le radar de pluie fait partie de la version complète, à payer une seule fois : 2,49 €.",
      ],
    },
    {
      heading: "Quelle appli vous convient ?",
      body: [
        {
          list: [
            "**Vous voulez aussi les alertes officielles :** prenez l’appli de l’IRM ou du KNMI. Ces services météo les publient eux-mêmes.",
            "**Vous voyagez beaucoup :** prenez Yr ou Weawow. Elles fonctionnent partout.",
            "**Vous voulez savoir vite jusqu’à quand il fera sec,** même de l’autre côté de la frontière : essayez le [radar de pluie d’OpenWeer](/).",
            "**Vous voulez un maximum de cartes :** gardez Buienradar et payez pour enlever la publicité. Cette appli prévoit jusqu’à 48 heures et propose aussi des cartes d’orages, de neige et de pollen.",
          ],
        },
      ],
    },
    {
      heading: "Que ne fait pas OpenWeer ?",
      body: [
        "Nous éditons une des applis de cette page. D’autres font mieux sur ces points :",
        {
          list: [
            "**Vous alerter en cas de temps dangereux.** Nous ne le faisons pas. Aux Pays-Bas, suivez les [codes jaune, orange et rouge](/kennis/code-geel-oranje-rood).",
            "**Montrer les orages.** Chez nous, vous voyez la pluie, pas la foudre.",
            "**Voir loin.** Nous nous arrêtons à huit jours. Le KNMI et l’IRM en montrent quatorze.",
            "**Avoir fait ses preuves.** OpenWeer est jeune et n’a encore que quelques avis.",
          ],
        },
      ],
    },
    {
      heading: "Sans publicité, est-ce aussi sans pistage ?",
      body: [
        "Non. Une appli sans publicité peut quand même collecter des données. Sur Google Play, chaque éditeur le déclare lui-même :",
        {
          list: [
            "**Weawow** ne collecte et ne partage rien.",
            "**Le KNMI** ne partage rien avec des tiers, mais peut collecter des données.",
            "**L’IRM et Yr** peuvent partager certaines données avec des tiers.",
            "**OpenWeer** n’a ni statistiques ni logiciel de pistage. Si vous cherchez un lieu, votre saisie est envoyée au service de recherche d’OpenStreetMap. Notre [politique de confidentialité](/privacy) en dit plus.",
          ],
        },
      ],
    },
    {
      heading: "Comment avons-nous comparé ?",
      body: [
        "Le 1er janvier 2027, nous avons lu les pages des éditeurs, l’App Store et Google Play. Une appli est « sans publicité » si Google Play n’en signale pas. Nous n’avons pas mesuré quelle appli prévoit le mieux le temps. Les prix peuvent changer et varier selon le pays.",
      ],
    },
  ],
  questions: [
    {
      question: "Le radar de l’appli KNMI montre-t-il des prévisions ?",
      answer:
        "Oui, depuis le 20 mai 2026. Vous voyez la pluie des deux dernières heures et la prévision des deux suivantes. Avant, le KNMI ne pouvait montrer que la pluie déjà tombée.",
    },
    {
      question: "Une appli gratuite est-elle moins précise que Buienradar ?",
      answer:
        "Nous ne l’avons pas mesuré. La plupart des radars de pluie néerlandais partent des mêmes mesures du KNMI. Toute prévision devient vite moins sûre après une demi-heure, la nôtre aussi.",
    },
    {
      question: "Puis-je utiliser un radar de pluie sans appli ?",
      answer:
        "Oui. Le radar de pluie d’OpenWeer fonctionne dans votre navigateur, sans publicité, compte ni cookies. L’IRM a aussi un radar sur son site.",
    },
  ],
  sources: [
    {
      label: "KNMI : à propos de l’appli KNMI (néerlandais)",
      url: SOURCE_URLS.knmi,
    },
    { label: "IRM : l’appli météo (néerlandais)", url: SOURCE_URLS.kmi },
    { label: "Google Play : Yr", url: SOURCE_URLS.yr },
    { label: "Google Play : Weawow", url: SOURCE_URLS.weawow },
    {
      label: "App Store : Buienradar (néerlandais)",
      url: SOURCE_URLS.buienradar,
    },
    {
      label: "App Store : Buienalarm (néerlandais)",
      url: SOURCE_URLS.buienalarm,
    },
    {
      label: "Weerplaza : abonnement (néerlandais)",
      url: SOURCE_URLS.weerplaza,
    },
    {
      label: "App Store : WetterOnline (allemand)",
      url: SOURCE_URLS.wetteronline,
    },
    { label: "App Store : Met Office (anglais)", url: SOURCE_URLS.metOffice },
    { label: "App Store : WarnWetter (allemand)", url: SOURCE_URLS.warnwetter },
  ],
});
