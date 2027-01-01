import { Link } from "~/i18n/Link";
import type { LegalText } from "../legal-text";

export const fr: LegalText = {
  meta: {
    title: "Confidentialité : données traitées | OpenWeer",
    description:
      "La politique de confidentialité d’OpenWeer : quelles données nous traitons ou non, combien de temps nous les gardons et comment retirer votre accord.",
  },
  title: <>Confiden&shy;tialité.</>,
  lead: "Pas de compte, pas de publicité. Des mesures seulement avec votre accord.",
  clauses: [
    {
      title: "En bref",
      body: (
        <p>
          OpenWeer est une plateforme météo open source, sans compte et sans
          publicité. Le site mesure avec Google Analytics quelles pages sont
          vues, mais seulement si vous êtes d’accord. Les applications ne
          mesurent rien. Les données météo sont des données ouvertes du KNMI, du
          DWD et du Met Office.
        </p>
      ),
    },
    {
      title: "Ce que nous ne faisons pas",
      body: (
        <ul>
          <li>
            Pas de comptes d’utilisateur, pas de connexion, pas d’adresses
            e-mail.
          </li>
          <li>Pas de publicité et pas de réseaux publicitaires.</li>
          <li>
            Pas de cookies d’analyse ni de scripts de Google sans votre accord.
          </li>
          <li>
            Pas de vente de données et pas d’utilisation à des fins
            publicitaires.
          </li>
        </ul>
      ),
    },
    {
      title: "Ce que nous traitons",
      body: (
        <>
          <h3>
            Site web (openweer.nl, openweer.be, openregenradar.de et
            openrainradar.com)
          </h3>
          <ul>
            <li>
              <strong>Journaux du serveur :</strong> notre serveur web (nginx)
              tient temporairement des journaux d’accès standard pour empêcher
              les abus et limiter le nombre de requêtes. Les adresses IP servent
              uniquement à cela et ne sont pas liées à une personne.
            </li>
            <li>
              <strong>Position :</strong> si vous partagez votre position via le
              navigateur, nous l’utilisons uniquement en local sur votre
              appareil, pour centrer le radar de pluie sur vous. Nous
              n’enregistrons pas vos coordonnées exactes sur notre serveur.
            </li>
            <li>
              <strong>Préférences :</strong> le thème (clair/sombre), le lieu
              choisi, votre choix sur les cookies et la fermeture de la barre de
              l’application sont enregistrés dans le <code>localStorage</code>{" "}
              de votre navigateur. Ces données ne quittent pas votre appareil.
            </li>
            <li>
              <strong>Google Analytics (seulement avec votre accord) :</strong>{" "}
              si vous choisissez <em>Accepter</em>, le site charge un script de
              Google, qui place deux cookies : <code>_ga</code> et{" "}
              <code>_ga_44XHTQJQE4</code>. Google reconnaît ainsi votre
              navigateur lors d’une prochaine visite. Pour nous, Google traite
              les pages que vous consultez, le site d’où vous venez, votre type
              d’appareil et de navigateur, et votre position approximative
              d’après votre adresse IP. Nous nous en servons uniquement pour
              améliorer OpenWeer ; les fonctions publicitaires sont désactivées.
              Google peut aussi traiter des données en dehors de l’UE.{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites?hl=fr"
                target="_blank"
                rel="noopener noreferrer"
              >
                Comment Google utilise les données
              </a>
              .
            </li>
          </ul>

          <h3>Application iOS</h3>
          <ul>
            <li>
              <strong>Notifications de pluie (facultatif) :</strong> si vous
              activez les notifications push, notre serveur enregistre votre
              jeton d’appareil APNs anonyme avec les coordonnées de vos lieux
              favoris. Nous pouvons ainsi vous prévenir quand la pluie approche.
              Nous ne lions pas ce jeton à un nom, une adresse e-mail ou un
              identifiant Apple : c’est un identifiant opaque d’Apple.
            </li>
            <li>
              <strong>Live Activity :</strong> tant qu’une averse est affichée
              sur votre écran verrouillé, notre serveur garde un code anonyme
              distinct d’Apple avec le lieu de cette averse, arrondi à environ
              un kilomètre. Nous pouvons ainsi mettre à jour la Live Activity et
              la retirer si le temps reste sec.
            </li>
            <li>
              <strong>Position :</strong> votre position actuelle est traitée
              uniquement sur votre appareil, pour afficher la météo et le radar
              là où vous êtes. Les coordonnées envoyées à notre API pour des
              demandes météo ne sont pas conservées en lien avec vous.
            </li>
            <li>
              <strong>Pas de SDK de suivi :</strong> l’application ne contient
              aucun SDK tiers d’analyse, de rapport de plantage ou de publicité.
            </li>
          </ul>

          <h3>Application Android</h3>
          <ul>
            <li>
              <strong>Position (facultatif) :</strong> l’application demande
              seulement votre position approximative. Pour une demande météo,
              elle envoie des coordonnées arrondies à environ un kilomètre.
              Elles restent sur le serveur tout au plus aussi longtemps que nos
              journaux. C’est Android qui cherche le nom de votre lieu.
            </li>
            <li>
              <strong>Notifications de pluie (facultatif) :</strong> votre
              téléphone vérifie lui-même si la pluie approche. Vos favoris et
              vos réglages restent sur votre téléphone ; il n’y a ni jeton ni
              compte.
            </li>
            <li>
              <strong>Recherche :</strong> ce que vous tapez pour chercher un
              lieu est envoyé à Nominatim, le service de recherche
              d’OpenStreetMap.
            </li>
            <li>
              <strong>Pas de SDK de suivi :</strong> cette application ne
              contient pas non plus de SDK tiers d’analyse, de rapport de
              plantage ou de publicité.
            </li>
          </ul>

          <h3>Poser une question</h3>
          <p>
            Si vous posez une question à l’assistant IA, elle passe par notre
            serveur vers GreenPT, qui fait tourner le modèle d’IA, avec le nom
            du lieu, les coordonnées arrondies et la prévision de pluie. Nous ne
            conservons pas vos questions.
          </p>
        </>
      ),
    },
    {
      title: "Durées de conservation",
      body: (
        <ul>
          <li>
            Journaux du serveur : 14 jours au maximum, puis suppression
            automatique.
          </li>
          <li>
            Google Analytics : les cookies expirent un an après votre dernière
            visite. Google garde les pages vues pendant deux mois et les données
            sur votre navigateur pendant quatorze mois ; ensuite, il ne reste
            que des totaux.
          </li>
          <li>
            Jetons d’appareil pour les notifications push : tant que les
            notifications sont activées et que l’application est installée. Si
            vous supprimez l’application ou désactivez les notifications push
            dans l’application, le jeton est supprimé de notre base de données.
          </li>
          <li>
            Live Activity : jusqu’à ce qu’elle disparaisse de votre écran
            verrouillé, et normalement jamais plus de huit heures.
          </li>
        </ul>
      ),
    },
    {
      title: "Retirer votre accord",
      body: (
        <>
          <p>
            <strong>Google Analytics :</strong> cliquez sur <em>Cookies</em> en
            bas de n’importe quelle page et choisissez <em>Refuser</em>. Les
            cookies sont alors supprimés et les mesures s’arrêtent.
          </p>
          <p>
            <strong>Applications :</strong> désactivez les notifications push
            dans l’application sous{" "}
            <em>Settings → Notifications → Rain notifications</em>, ou supprimez
            l’application. Dans les deux cas, votre jeton d’appareil est
            supprimé chez nous. Vous retirez l’accès à votre position dans les
            réglages de votre téléphone.
          </p>
          <p>
            Vous voulez consulter vos données ou les faire supprimer ?
            Écrivez-nous un e-mail. Vous pouvez aussi déposer une plainte auprès
            de l’autorité néerlandaise de protection des données, l’
            <a
              href="https://www.autoriteitpersoonsgegevens.nl"
              target="_blank"
              rel="noopener noreferrer"
            >
              Autoriteit Persoonsgegevens
            </a>
            .
          </p>
        </>
      ),
    },
    {
      title: "Sources",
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
          , sous{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.fr"
            target="_blank"
            rel="noopener noreferrer"
          >
            licence CC&nbsp;BY&nbsp;4.0
          </a>
          . Pour l’Allemagne, elles viennent du Deutscher Wetterdienst et pour
          le Royaume-Uni du Met Office, voir les{" "}
          <Link to="/terms">conditions</Link>. OpenWeer ne fait pas partie de
          ces services météo.
        </p>
      ),
    },
    {
      title: "Contact",
      body: (
        <p>
          Des questions sur la confidentialité ? Écrivez à{" "}
          <a href="mailto:privacy@openweer.nl">privacy@openweer.nl</a>.
        </p>
      ),
    },
    {
      title: "À propos de cette traduction",
      body: (
        <p>
          Ce texte est une traduction. S’il diffère du{" "}
          <a href="/privacy" hrefLang="nl">
            texte néerlandais
          </a>
          , c’est le texte néerlandais qui compte.
        </p>
      ),
    },
  ],
};
