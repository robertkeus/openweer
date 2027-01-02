import { Link } from "~/i18n/Link";
import type { LegalText } from "../legal-text";

export const fr: LegalText = {
  meta: {
    title: "Confidentialité : données traitées | OpenWeer",
    description:
      "La politique de confidentialité d’OpenWeer : quelles données nous traitons ou non, combien de temps nous les gardons et comment retirer votre accord.",
  },
  title: <>Confiden&shy;tialité.</>,
  lead: "Pas de compte, pas de publicité, pas de suivi.",
  clauses: [
    {
      title: "En bref",
      body: (
        <p>
          OpenWeer est une plateforme météo open source, sans compte et sans
          publicité. Elle s’appelle OpenRainRadar en anglais et OpenRegenradar
          en allemand. Cette politique vaut pour les sites et les applications
          sous ces trois noms. Le site et les applications ne vous suivent pas :
          nous ne mesurons pas les visites et ne plaçons pas de cookies. Les
          données météo sont des données ouvertes du KNMI, du DWD et du Met
          Office.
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
            Pas de statistiques de visite, pas de cookies et pas de scripts de
            tiers qui vous suivent.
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
              <strong>Journaux du serveur :</strong> notre serveur web tient
              temporairement des journaux d’accès standard pour empêcher les
              abus et limiter le nombre de requêtes. Les adresses IP servent
              uniquement à cela et ne sont pas liées à une personne.
            </li>
            <li>
              <strong>Position :</strong> si vous partagez votre position via le
              navigateur, elle est envoyée à notre serveur pour obtenir la pluie
              et la météo, et à Nominatim pour trouver le nom de votre lieu. Sur
              notre serveur, elle figure uniquement dans les journaux, réduite à
              environ un kilomètre, pas plus longtemps que nous ne les
              conservons.
            </li>
            <li>
              <strong>Préférences :</strong> le thème (clair/sombre), le lieu
              choisi et la fermeture de la barre de l’application sont
              enregistrés dans le <code>localStorage</code> de votre navigateur.
              Ces données ne quittent pas votre appareil.
            </li>
          </ul>

          <h3>Application iOS</h3>
          <ul>
            <li>
              <strong>Notifications de pluie (facultatif) :</strong> si vous
              activez les notifications push, notre serveur enregistre votre
              jeton d’appareil APNs avec vos lieux favoris : le nom que vous
              leur donnez, les coordonnées, arrondies à environ un kilomètre, et
              vos réglages d’alerte. Nous gardons aussi la langue et la version
              de l’application et la date de sa dernière ouverture. Nous pouvons
              ainsi vous prévenir quand la pluie approche. Nous ne lions pas ce
              jeton à un nom, une adresse e-mail ou un identifiant Apple : c’est
              un identifiant opaque d’Apple.
            </li>
            <li>
              <strong>Live Activity :</strong> tant qu’une averse est affichée
              sur votre écran verrouillé, notre serveur garde un code anonyme
              distinct d’Apple avec le lieu de cette averse, arrondi à environ
              un kilomètre. Nous pouvons ainsi mettre à jour la Live Activity et
              la retirer si le temps reste sec.
            </li>
            <li>
              <strong>Position :</strong> pour une demande météo, l’application
              envoie des coordonnées arrondies à environ un kilomètre. La
              version 2.0.0 et les précédentes les envoient à une dizaine de
              mètres près ; nous les réduisons dans nos journaux. Elles restent
              sur le serveur tout au plus aussi longtemps que ces journaux. Le
              nom de votre lieu est demandé à Apple.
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
              <strong>Pas de SDK de suivi :</strong> cette application ne
              contient pas non plus de SDK tiers d’analyse, de rapport de
              plantage ou de publicité.
            </li>
          </ul>

          <h3>Autres services</h3>
          <ul>
            <li>
              <strong>Cloudflare :</strong> les sites et les applications
              accèdent à notre serveur via Cloudflare, qui bloque les abus.
              Cloudflare traite pour cela votre adresse IP.
            </li>
            <li>
              <strong>Carte :</strong> la carte sous le radar vient
              d’OpenFreeMap. Ce service voit votre adresse IP et la partie de la
              carte que vous regardez.
            </li>
            <li>
              <strong>Recherche :</strong> ce que vous tapez sur le site ou dans
              une application pour chercher un lieu est envoyé à Nominatim, le
              service de recherche d’OpenStreetMap.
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
            Jetons d’appareil pour les notifications push et données associées :
            tant que les notifications de pluie sont activées dans l’application
            et que celle-ci est installée. Si vous les désactivez dans
            l’application, nous supprimons tout immédiatement. Si vous supprimez
            l’application, seul Apple peut nous le dire. C’est pourquoi nous
            envoyons un message invisible à un appareil dont nous n’avons pas eu
            de nouvelles depuis une semaine, au plus une fois par semaine. Quand
            Apple signale que l’application n’est plus là, nous supprimons tout.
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
            <strong>Applications :</strong> désactivez les notifications push
            dans l’application sous{" "}
            <em>Settings → Notifications → Rain notifications</em>, ou supprimez
            l’application. Si vous les désactivez, nous supprimons immédiatement
            votre jeton d’appareil et vos favoris de notre serveur ; après la
            suppression de l’application, nous le faisons dès qu’Apple nous en
            informe. Si vous désactivez les notifications seulement dans les
            réglages de votre iPhone, le jeton est conservé. Vous retirez
            l’accès à votre position dans les réglages de votre téléphone.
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
