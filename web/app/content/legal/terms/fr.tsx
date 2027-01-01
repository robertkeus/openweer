import type { LegalText } from "../legal-text";

export const fr: LegalText = {
  meta: {
    title: "Conditions d’utilisation du service | OpenWeer",
    description:
      "Les conditions d’OpenWeer : gratuit, sans garantie sur la météo. Avec la licence du code (MIT) et celle des données météo (CC BY 4.0 et CC BY-SA 4.0).",
  },
  title: "Conditions.",
  lead: "Gratuit et open source, sans garanties.",
  clauses: [
    {
      title: "À propos d’OpenWeer",
      body: (
        <p>
          OpenWeer est une plateforme météo gratuite et open source pour les
          Pays-Bas, la Belgique, l’Allemagne et le Royaume-Uni. Elle s’appelle
          OpenRainRadar en anglais et OpenRegenradar en allemand. Ces conditions
          valent pour les sites et les applications sous ces trois noms. C’est
          un projet personnel de Robert Keus, proposé sans but lucratif. Le code
          source est publié sous{" "}
          <a
            href="https://opensource.org/license/mit"
            target="_blank"
            rel="noopener noreferrer"
          >
            licence MIT
          </a>{" "}
          sur{" "}
          <a
            href="https://github.com/robertkeus/OpenRainRadar"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          .
        </p>
      ),
    },
    {
      title: "Acceptation",
      body: (
        <p>
          En utilisant OpenWeer (le site ou l’une des applications), vous
          acceptez ces conditions. N’utilisez pas OpenWeer si vous n’êtes pas
          d’accord.
        </p>
      ),
    },
    {
      title: "Aucune garantie",
      body: (
        <>
          <p>
            OpenWeer est fourni « tel quel ». Nous faisons de notre mieux pour
            afficher des informations météo à jour, mais nous ne donnons{" "}
            <strong>aucune garantie</strong> sur l’exactitude, l’exhaustivité,
            l’actualité ou la disponibilité du service. Il n’y a pas d’accord de
            niveau de service (SLA) : des interruptions, des erreurs de
            prévision et des pannes sont possibles.
          </p>
          <p>
            Pour les décisions dont dépendent des vies ou la sécurité (aviation,
            navigation, secours, sécurité d’événements), consultez toujours des
            sources officielles, comme les{" "}
            <a
              href="https://www.knmi.nl/nederland-nu/weer/waarschuwingen"
              target="_blank"
              rel="noopener noreferrer"
            >
              avertissements du KNMI
            </a>
            .
          </p>
        </>
      ),
    },
    {
      title: "Responsabilité",
      body: (
        <p>
          Dans les limites permises par la loi, OpenWeer (Robert Keus) n’est pas
          responsable des dommages directs ou indirects liés à l’utilisation du
          service ou à l’impossibilité de l’utiliser, y compris les dommages
          causés par des prévisions météo ou par leur absence.
        </p>
      ),
    },
    {
      title: "Utilisation et limites",
      body: (
        <p>
          L’API est destinée à un usage personnel et non commercial. Le trafic
          automatisé massif, l’extraction des tuiles de carte et les autres
          formes d’utilisation excessive peuvent être bloqués ou limités sans
          préavis.
        </p>
      ),
    },
    {
      title: "Mention des sources",
      body: (
        <p>
          Les données météo viennent du{" "}
          <a
            href="https://www.knmi.nl"
            target="_blank"
            rel="noopener noreferrer"
          >
            KNMI
          </a>
          , l’institut météo néerlandais, sous{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.fr"
            target="_blank"
            rel="noopener noreferrer"
          >
            licence CC&nbsp;BY&nbsp;4.0
          </a>
          . Le radar et les mesures en Allemagne viennent du Deutscher
          Wetterdienst (DWD), sous la même licence. Au Royaume-Uni, ils viennent
          du Met Office (© Crown copyright), sous{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr"
            target="_blank"
            rel="noopener noreferrer"
          >
            licence CC&nbsp;BY-SA&nbsp;4.0
          </a>
          . Cette licence vaut aussi pour les images et les chiffres de pluie
          qu’OpenWeer en tire. OpenWeer ne fait pas partie de ces services météo
          et n’est ni approuvé ni sponsorisé par eux.
        </p>
      ),
    },
    {
      title: "Modifications",
      body: (
        <p>
          Ces conditions peuvent être modifiées à tout moment. La version
          actuelle se trouve toujours sur cette page, avec la date de mise à
          jour en haut.
        </p>
      ),
    },
    {
      title: "Droit applicable",
      body: (
        <p>
          Ces conditions sont régies par le droit néerlandais. Les litiges sont
          soumis au juge compétent aux Pays-Bas.
        </p>
      ),
    },
    {
      title: "Contact",
      body: (
        <p>
          Des questions ? <a href="mailto:info@openweer.nl">info@openweer.nl</a>
          .
        </p>
      ),
    },
    {
      title: "À propos de cette traduction",
      body: (
        <p>
          Ce texte est une traduction. S’il diffère du{" "}
          <a href="/terms" hrefLang="nl">
            texte néerlandais
          </a>
          , c’est le texte néerlandais qui compte.
        </p>
      ),
    },
  ],
};
