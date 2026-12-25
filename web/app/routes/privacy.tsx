import { type Clause, LegalPage } from "~/components/LegalPage";
import type { Route } from "./+types/privacy";

export function meta(_: Route.MetaArgs) {
  return [
    { title: "OpenWeer — Privacy" },
    {
      name: "description",
      content:
        "Privacybeleid van OpenWeer: welke gegevens we wel en niet verwerken, en waarom.",
    },
  ];
}

const CLAUSES: Clause[] = [
  {
    title: "Korte versie",
    body: (
      <>
        <p>
          OpenWeer is een open-source weerplatform zonder accounts, zonder
          advertenties en zonder trackers. We verzamelen geen persoonlijke
          gegevens. Weerdata komt van het KNMI (open data, CC&nbsp;BY&nbsp;4.0).
        </p>
      </>
    ),
  },
  {
    title: "Wat we niet doen",
    body: (
      <>
        <ul>
          <li>Geen gebruikersaccounts, geen inlog, geen e-mailadressen.</li>
          <li>Geen advertenties en geen advertentienetwerken.</li>
          <li>
            Geen analytics-cookies, geen tracking-pixels, geen
            derde-partij-scripts die je over websites volgen.
          </li>
          <li>Geen verkoop of deling van gegevens met derden.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Wat we wel verwerken",
    body: (
      <>
        <h3>Website (openweer.nl)</h3>
        <ul>
          <li>
            <strong>Serverlogs:</strong> onze webserver (nginx) houdt tijdelijk
            standaard toegangslogs bij om misbruik en rate-limiting af te
            dwingen. IP-adressen worden uitsluitend voor dat doel gebruikt en
            niet aan een persoon gekoppeld.
          </li>
          <li>
            <strong>Locatie:</strong> als je locatie deelt via de browser
            gebruiken we die alleen lokaal in je apparaat om de regenradar op je
            positie te centreren. We slaan je exacte coördinaten niet op op onze
            server.
          </li>
          <li>
            <strong>Voorkeuren:</strong> thema (licht/donker), geselecteerde
            locatie en of je de app-balk hebt gesloten worden in{" "}
            <code>localStorage</code> van je browser opgeslagen — die data
            verlaat je apparaat niet.
          </li>
        </ul>

        <h3>iOS-app</h3>
        <ul>
          <li>
            <strong>Regennotificaties (optioneel):</strong> als je pushmeldingen
            aanzet, slaat onze server je anonieme APNs device-token op samen met
            de coördinaten van je favoriete locaties. Daarmee kunnen we je
            waarschuwen voor naderende regen. We koppelen die token niet aan een
            naam, e-mailadres of Apple-ID — het is een ondoorzichtige identifier
            van Apple.
          </li>
          <li>
            <strong>Locatie:</strong> je actuele locatie wordt alleen op je
            apparaat verwerkt om weer en radar voor jouw positie te tonen.
            Coördinaten die naar onze API worden gestuurd voor weerverzoeken
            worden niet aan jou gekoppeld bewaard.
          </li>
          <li>
            <strong>Geen tracking-SDK&apos;s:</strong> de app bevat geen
            analytics-, crash- of advertentie-SDK&apos;s van derden.
          </li>
        </ul>

        <h3>Android-app</h3>
        <ul>
          <li>
            <strong>Locatie (optioneel):</strong> de app vraagt alleen je
            locatie bij benadering. Voor een weerverzoek stuurt de app
            coördinaten mee die zijn afgerond op ongeveer een kilometer. Die
            staan hooguit zo lang als onze serverlogs op de server. De naam van
            je plek zoekt Android zelf op.
          </li>
          <li>
            <strong>Regenmeldingen (optioneel):</strong> je toestel kijkt zelf
            of er regen aankomt. Je favorieten en instellingen staan alleen op
            je toestel; er is geen token en geen account.
          </li>
          <li>
            <strong>Zoeken:</strong> wat je intypt om een plaats te zoeken, gaat
            naar Nominatim, de zoekdienst van OpenStreetMap.
          </li>
          <li>
            <strong>Geen tracking-SDK&apos;s:</strong> ook deze app bevat geen
            analytics-, crash- of advertentie-SDK&apos;s van derden.
          </li>
        </ul>

        <h3>Vraag het</h3>
        <p>
          Stel je een vraag aan de AI-assistent, dan gaat die met de naam van de
          plek, de afgeronde coördinaten en de regenverwachting via onze server
          naar GreenPT, dat het AI-model draait. Wij bewaren je vragen niet.
        </p>
      </>
    ),
  },
  {
    title: "Bewaartermijnen",
    body: (
      <>
        <ul>
          <li>Serverlogs: maximaal 14 dagen, daarna automatisch verwijderd.</li>
          <li>
            Push device-tokens: zolang je notificaties hebt aanstaan en de app
            geïnstalleerd is. Verwijder je de app of zet je push uit in de app,
            dan wordt de token verwijderd uit onze database.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Toestemming intrekken",
    body: (
      <>
        <p>
          Zet pushmeldingen uit via{" "}
          <em>Instellingen → Meldingen → Regennotificaties</em> in de app, of
          verwijder de app. In beide gevallen wordt je device-token bij ons
          verwijderd. De toegang tot je locatie trek je in via de instellingen
          van je toestel.
        </p>
      </>
    ),
  },
  {
    title: "Bronvermelding",
    body: (
      <>
        <p>
          Weerdata is afkomstig van het{" "}
          <a
            href="https://www.knmi.nl"
            target="_blank"
            rel="noopener noreferrer"
          >
            KNMI
          </a>{" "}
          onder de{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.nl"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC&nbsp;BY&nbsp;4.0-licentie
          </a>
          . OpenWeer is geen onderdeel van het KNMI.
        </p>
      </>
    ),
  },
  {
    title: "Contact",
    body: (
      <>
        <p>
          Vragen over privacy? Mail naar{" "}
          <a href="mailto:privacy@openweer.nl">privacy@openweer.nl</a>.
        </p>
      </>
    ),
  },
  {
    title: "English summary",
    body: (
      <>
        <p>
          OpenWeer is an open-source weather platform with no accounts, no ads
          and no third-party trackers. The website keeps short-lived nginx
          access logs only for rate-limiting. The iOS app stores an anonymous
          APNs device token plus your favourite coordinates on our server{" "}
          <em>only</em> when you opt in to rain push notifications; turning push
          off or deleting the app removes the token. The Android app asks for
          your approximate location only and sends it rounded to about a
          kilometre; your phone checks for rain itself, so favourites and
          settings never leave it. Place searches go to OpenStreetMap&apos;s
          Nominatim, and questions to the AI assistant go through our server to
          GreenPT; we do not keep them. Weather data is © KNMI,
          CC&nbsp;BY&nbsp;4.0. Questions: privacy@openweer.nl.
        </p>
      </>
    ),
  },
];

export default function Privacy() {
  return (
    <LegalPage
      title={<>Privacy.</>}
      lead="Geen accounts, geen advertenties, geen trackers."
      updated="24 december 2026"
      clauses={CLAUSES}
    />
  );
}
