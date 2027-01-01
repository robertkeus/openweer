import type { Clause } from "~/components/Clauses";
import type { LegalText } from "../legal-text";

const CLAUSES: Clause[] = [
  {
    title: "Over OpenWeer",
    body: (
      <>
        <p>
          OpenWeer is een gratis, open-source weerplatform voor Nederland,
          België, Duitsland en het Verenigd Koninkrijk. In het Engels heten de
          website en de app OpenRainRadar, in het Duits OpenRegenradar. Deze
          voorwaarden gelden voor alle drie. Het is een persoonlijk project van
          Robert Keus en wordt zonder winstoogmerk aangeboden. De broncode staat
          onder de{" "}
          <a
            href="https://opensource.org/license/mit"
            target="_blank"
            rel="noopener noreferrer"
          >
            MIT-licentie
          </a>{" "}
          op{" "}
          <a
            href="https://github.com/robertkeus/OpenRainRadar"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          .
        </p>
      </>
    ),
  },
  {
    title: "Acceptatie",
    body: (
      <>
        <p>
          Door OpenWeer (de website of een van de apps) te gebruiken ga je
          akkoord met deze voorwaarden. Gebruik je OpenWeer niet als je het er
          niet mee eens bent.
        </p>
      </>
    ),
  },
  {
    title: "Geen garanties",
    body: (
      <>
        <p>
          OpenWeer wordt aangeboden &ldquo;as is&rdquo;. We doen ons best om
          actuele weerinformatie te tonen, maar geven{" "}
          <strong>geen garanties</strong> over juistheid, volledigheid,
          actualiteit of beschikbaarheid van de service. Er is geen service
          level agreement (SLA): downtime, fouten in de voorspelling en
          storingen kunnen voorkomen.
        </p>
        <p>
          Voor levens- of veiligheidskritische beslissingen (vliegverkeer,
          scheepvaart, hulpdiensten, evenementenbeveiliging) moet je altijd
          officiële bronnen raadplegen, zoals het{" "}
          <a
            href="https://www.knmi.nl/nederland-nu/weer/waarschuwingen"
            target="_blank"
            rel="noopener noreferrer"
          >
            KNMI-waarschuwingen
          </a>
          .
        </p>
      </>
    ),
  },
  {
    title: "Aansprakelijkheid",
    body: (
      <>
        <p>
          Voor zover wettelijk toegestaan is OpenWeer (Robert Keus) niet
          aansprakelijk voor directe of indirecte schade die voortkomt uit
          gebruik of het niet kunnen gebruiken van de service, inclusief schade
          door (uitblijvende) weersvoorspellingen.
        </p>
      </>
    ),
  },
  {
    title: "Gebruik & rate-limiting",
    body: (
      <>
        <p>
          De API is bedoeld voor persoonlijk en niet-commercieel gebruik.
          Geautomatiseerd massaal verkeer, scraping van tile-endpoints en andere
          vormen van overmatig gebruik kunnen worden geblokkeerd of gerate-limit
          zonder voorafgaande kennisgeving.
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
          . De radar en metingen in Duitsland komen van de Deutscher
          Wetterdienst (DWD), onder dezelfde licentie. In het Verenigd
          Koninkrijk komen ze van het Met Office (© Crown copyright), onder de{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/deed.nl"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC&nbsp;BY-SA&nbsp;4.0-licentie
          </a>
          . Die geldt ook voor de regenbeelden en regencijfers die OpenWeer
          daarvan maakt. OpenWeer is geen onderdeel van deze weerdiensten en is
          niet door ze goedgekeurd of gesponsord.
        </p>
      </>
    ),
  },
  {
    title: "Wijzigingen",
    body: (
      <>
        <p>
          Deze voorwaarden kunnen op elk moment worden aangepast. De actuele
          versie is altijd op deze pagina te vinden, met de datum &ldquo;Laatst
          bijgewerkt&rdquo; bovenaan.
        </p>
      </>
    ),
  },
  {
    title: "Toepasselijk recht",
    body: (
      <>
        <p>
          Op deze voorwaarden is Nederlands recht van toepassing. Geschillen
          worden voorgelegd aan de bevoegde rechter in Nederland.
        </p>
      </>
    ),
  },
  {
    title: "Contact",
    body: (
      <>
        <p>
          Vragen? <a href="mailto:info@openweer.nl">info@openweer.nl</a>.
        </p>
      </>
    ),
  },
  {
    title: "English summary",
    body: (
      <>
        <p>
          OpenWeer, called OpenRainRadar in English and OpenRegenradar in
          German, is a free, open-source (MIT) personal project by Robert Keus.
          The service is provided &ldquo;as is&rdquo;, without warranties or any
          SLA, and you must rely on official KNMI warnings for safety-critical
          decisions. To the extent permitted by law, no liability is accepted
          for damages resulting from use of the service or from inaccurate
          forecasts. Weather data is © KNMI and DWD, CC&nbsp;BY&nbsp;4.0, and ©
          Met Office, CC&nbsp;BY-SA&nbsp;4.0; OpenWeer is not affiliated with
          them. Dutch law applies.
        </p>
      </>
    ),
  },
];

export const nl: LegalText = {
  meta: {
    title: "Voorwaarden voor het gebruik | OpenWeer",
    description:
      "De voorwaarden van OpenWeer: gratis te gebruiken, zonder garantie op het weer. Met de licentie van de code (MIT) en van de weerdata (CC BY 4.0 en CC BY-SA 4.0).",
  },
  title: <>Voor&shy;waarden.</>,
  lead: "Gratis en open source, zonder garanties.",
  clauses: CLAUSES,
};
