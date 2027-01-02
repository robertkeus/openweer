import type { LegalText } from "~/content/legal/legal-text";
import { MCP_URL, McpAddress } from "~/components/Mcp";
import { Link } from "~/i18n/Link";

const TOOLS = [
  [
    "get_rain",
    "la pluie à un endroit : toutes les cinq minutes pour les deux prochaines heures, puis par heure",
  ],
  ["get_rain_in_cities", "la pluie dans 56 villes, pour comparer"],
  ["get_current_weather", "les dernières mesures de la station la plus proche"],
  ["get_daily_forecast", "la prévision par jour, sur huit jours"],
  ["get_hourly_forecast", "la prévision par heure, jusqu’à huit jours"],
] as const;

const PAGE_TOOLS = [
  ["find_place", "trouver les coordonnées d’un lieu par son nom"],
  [
    "show_place_on_radar",
    "montrer un lieu sur le radar de pluie, sur la page du radar",
  ],
] as const;

const ENDPOINTS = [
  ["/api/rain/52.37/4.89", "la pluie à un endroit"],
  ["/api/rain/places", "la pluie dans 56 villes"],
  ["/api/weather/52.37/4.89", "les dernières mesures"],
  ["/api/forecast/52.37/4.89", "la prévision par jour"],
  ["/api/forecast/52.37/4.89/hourly", "la prévision par heure"],
] as const;

export const fr: LegalText = {
  meta: {
    title: "API météo et serveur MCP gratuits | OpenWeer",
    description:
      "La météo en Belgique, aux Pays-Bas, en Allemagne et au Royaume-Uni dans votre application d’IA : serveur MCP gratuit ou API ouverte. Sans compte ni clé.",
  },
  title: "Docs.",
  lead: "La météo dans votre application d’IA ou votre propre projet. Gratuit, sans compte.",
  clauses: [
    {
      title: "Serveur MCP",
      body: (
        <>
          <p>
            Avec MCP (Model Context Protocol), une application d’IA va chercher
            elle-même des données. Le serveur MCP d’OpenWeer donne la météo pour
            n’importe quel endroit aux Pays-Bas, en Belgique, en Allemagne et au
            Royaume-Uni. Il est gratuit, sans compte ni clé, et il ne peut que
            lire. Voici l’adresse :
          </p>
          <McpAddress />
        </>
      ),
    },
    {
      title: "Connexion",
      body: (
        <>
          <ul>
            <li>
              <strong>Claude :</strong> ouvrez <em>Connecteurs</em> dans les
              paramètres, ajoutez un connecteur personnalisé et collez
              l’adresse.
            </li>
            <li>
              <strong>Claude Code :</strong> lancez ceci dans votre terminal :{" "}
              <code className="[overflow-wrap:anywhere]">
                claude mcp add --transport http openweer {MCP_URL}
              </code>
            </li>
            <li>
              <strong>Autres applications :</strong> ajoutez un serveur MCP
              distant avec cette adresse. Choisissez <em>Streamable HTTP</em> si
              l’application demande le type, et aucune authentification.
            </li>
          </ul>
          <p>
            Demandez ensuite par exemple : « Est-ce que je peux rentrer à vélo
            au sec à cinq heures à Utrecht ? »
          </p>
        </>
      ),
    },
    {
      title: "Outils",
      body: (
        <ul>
          {TOOLS.map(([name, what]) => (
            <li key={name}>
              <code>{name}</code> : {what}.
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: "WebMCP",
      body: (
        <>
          <p>
            Vous utilisez un agent d’IA dans votre navigateur ? Alors il n’y a
            rien à relier. Avec WebMCP, ce site propose les mêmes outils à
            l’agent, et deux de plus :
          </p>
          <ul>
            {PAGE_TOOLS.map(([name, what]) => (
              <li key={name}>
                <code>{name}</code> : {what}.
              </li>
            ))}
          </ul>
          <p>
            WebMCP est nouveau et encore en développement. Il ne fonctionne que
            dans les navigateurs compatibles.
          </p>
        </>
      ),
    },
    {
      title: "API",
      body: (
        <>
          <p>
            Les mêmes données sont disponibles en JSON, avec la latitude et la
            longitude dans l’adresse. Ces exemples sont pour Amsterdam :
          </p>
          <ul>
            {ENDPOINTS.map(([path, what]) => (
              <li key={path}>
                <a href={path}>
                  <code className="[overflow-wrap:anywhere]">{path}</code>
                </a>{" "}
                : {what}.
              </li>
            ))}
          </ul>
          <p>
            La description complète se trouve dans{" "}
            <a href="/api/openapi.json">
              <code>/api/openapi.json</code>
            </a>
            .
          </p>
        </>
      ),
    },
    {
      title: "Conditions",
      body: (
        <ul>
          <li>
            Citez le KNMI, et pour l’Allemagne aussi le DWD, comme source
            (CC&nbsp;BY&nbsp;4.0) si vous partagez les données. Pour le
            Royaume-Uni, c’est le Met Office (CC&nbsp;BY-SA&nbsp;4.0).
          </li>
          <li>
            Pour un usage personnel et non commercial, voir les{" "}
            <Link to="/terms">conditions</Link>. Si vous envoyez trop de
            requêtes à la suite, vous n’aurez pas de réponse pendant un moment.
          </li>
          <li>
            Uniquement pour les Pays-Bas, la Belgique, l’Allemagne et le
            Royaume-Uni. Les mesures viennent de la station météo du KNMI, du
            DWD ou du Met Office la plus proche, jusqu’à 75 kilomètres. C’est
            pourquoi une partie de la Belgique n’a pas de mesures. Pour les
            avertissements, consultez toujours{" "}
            <a
              href="https://www.knmi.nl/nederland-nu/weer/waarschuwingen"
              target="_blank"
              rel="noopener noreferrer"
            >
              knmi.nl
            </a>
            , pour la Belgique{" "}
            <a
              href="https://www.meteo.be/fr"
              target="_blank"
              rel="noopener noreferrer"
            >
              meteo.be
            </a>
            , pour l’Allemagne{" "}
            <a
              href="https://www.dwd.de"
              target="_blank"
              rel="noopener noreferrer"
            >
              dwd.de
            </a>{" "}
            et pour le Royaume-Uni{" "}
            <a
              href="https://www.metoffice.gov.uk/weather/warnings-and-advice/uk-warnings"
              target="_blank"
              rel="noopener noreferrer"
            >
              metoffice.gov.uk
            </a>
            .
          </li>
        </ul>
      ),
    },
  ],
};
