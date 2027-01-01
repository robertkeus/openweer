import type { Clause } from "~/components/Clauses";
import type { LegalText } from "../legal-text";

const CLAUSES: Clause[] = [
  {
    title: "Korte versie",
    body: (
      <>
        <p>
          OpenWeer is een open-source weerplatform zonder accounts en zonder
          advertenties. In het Engels heten de website en de app OpenRainRadar,
          in het Duits OpenRegenradar. Dit privacybeleid geldt voor alle drie.
          De website en de apps volgen je niet: we meten geen bezoek en plaatsen
          geen cookies. Weerdata is open data van het KNMI, de DWD en het Met
          Office.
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
            Geen bezoekersstatistieken, geen cookies en geen scripts van derden
            die je volgen.
          </li>
          <li>Geen verkoop van gegevens en geen gebruik voor advertenties.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Wat we wel verwerken",
    body: (
      <>
        <h3>
          Website (openweer.nl, openweer.be, openregenradar.de en
          openrainradar.com)
        </h3>
        <ul>
          <li>
            <strong>Serverlogs:</strong> onze webserver houdt tijdelijk
            standaard toegangslogs bij om misbruik tegen te gaan en het aantal
            verzoeken te beperken. IP-adressen worden uitsluitend voor dat doel
            gebruikt en niet aan een persoon gekoppeld.
          </li>
          <li>
            <strong>Locatie:</strong> als je je locatie deelt via de browser,
            gaat die naar onze server om de regen en het weer op te halen, en
            naar Nominatim om de naam van je plek te vinden. Op onze server
            staat je locatie alleen in de serverlogs, en niet langer dan we die
            bewaren.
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
            <strong>Regenmeldingen (optioneel):</strong> als je pushmeldingen
            aanzet, slaat onze server je anonieme APNs device-token op samen met
            de coördinaten van je favoriete locaties. Daarmee kunnen we je
            waarschuwen voor naderende regen. We koppelen die token niet aan een
            naam, e-mailadres of Apple-ID — het is een ondoorzichtige identifier
            van Apple.
          </li>
          <li>
            <strong>Live Activity:</strong> staat er een bui op je
            toegangsscherm, dan bewaart onze server een aparte anonieme code van
            Apple met de plek van die bui, afgerond op ongeveer een kilometer.
            Zo kunnen we de Live Activity bijwerken en weghalen als het droog
            blijft.
          </li>
          <li>
            <strong>Locatie:</strong> voor een weerverzoek stuurt de app
            coördinaten mee die zijn afgerond op ongeveer een kilometer. Die
            staan hooguit zo lang als onze serverlogs op de server. De naam van
            je plek wordt opgezocht bij Apple.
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
            <strong>Geen tracking-SDK&apos;s:</strong> ook deze app bevat geen
            analytics-, crash- of advertentie-SDK&apos;s van derden.
          </li>
        </ul>

        <h3>Andere diensten</h3>
        <ul>
          <li>
            <strong>Cloudflare:</strong> de websites en de apps bereiken onze
            server via Cloudflare, dat misbruik tegenhoudt. Cloudflare verwerkt
            daarvoor je IP-adres.
          </li>
          <li>
            <strong>Kaart:</strong> de kaart onder de radar komt van
            OpenFreeMap. Die dienst ziet je IP-adres en het deel van de kaart
            dat je bekijkt.
          </li>
          <li>
            <strong>Zoeken:</strong> wat je op de website of in een app intypt
            om een plaats te zoeken, gaat naar Nominatim, de zoekdienst van
            OpenStreetMap.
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
          <li>
            Live Activity: tot die van je toegangsscherm verdwijnt, en normaal
            nooit langer dan acht uur.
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
          <strong>Apps:</strong> zet pushmeldingen uit via{" "}
          <em>Instellingen → Meldingen → Regenmeldingen</em> in de app, of
          verwijder de app. In beide gevallen wordt je device-token bij ons
          verwijderd. De toegang tot je locatie trek je in via de instellingen
          van je toestel.
        </p>
        <p>
          Wil je gegevens inzien of laten verwijderen? Mail ons. Je kunt ook een
          klacht indienen bij de{" "}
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
          . Voor Duitsland komt ze van de Deutscher Wetterdienst en voor het
          Verenigd Koninkrijk van het Met Office, zie de{" "}
          <a href="/terms">voorwaarden</a>. OpenWeer is geen onderdeel van deze
          weerdiensten.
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
          OpenWeer is an open-source weather platform with no accounts and no
          ads. It is called OpenRainRadar in English and OpenRegenradar in
          German; this policy covers all three. The website and the apps contain
          no analytics and set no cookies. Our server keeps short-lived access
          logs, only against abuse and for rate-limiting. All traffic reaches it
          through Cloudflare, and the map comes from OpenFreeMap; both see your
          IP address. If you share your location on the website, it goes to our
          server and to Nominatim. The iOS app stores an anonymous APNs device
          token plus your favourite coordinates on our server <em>only</em> when
          you opt in to rain push notifications; turning push off or deleting
          the app removes the token. While a shower is on your Lock Screen as a
          Live Activity, our server also keeps a separate anonymous code for it
          with the place, rounded to about a kilometre, so we can update and
          remove it; normally for no more than eight hours. The Android app asks
          for your approximate location only and sends it rounded to about a
          kilometre; your phone checks for rain itself, so favourites and
          settings never leave it. Place searches go to OpenStreetMap&apos;s
          Nominatim, and questions to the AI assistant go through our server to
          GreenPT; we do not keep them. Weather data is © KNMI and DWD,
          CC&nbsp;BY&nbsp;4.0, and © Met Office, CC&nbsp;BY-SA&nbsp;4.0.
          Questions: privacy@openweer.nl.
        </p>
      </>
    ),
  },
];

export const nl: LegalText = {
  meta: {
    title: "Privacy: welke gegevens we verwerken | OpenWeer",
    description:
      "Het privacybeleid van OpenWeer: welke gegevens we wel en niet verwerken, hoe lang we die bewaren en hoe je je toestemming weer intrekt.",
  },
  title: "Privacy.",
  lead: "Geen accounts, geen advertenties, geen tracking.",
  clauses: CLAUSES,
};
