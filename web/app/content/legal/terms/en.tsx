import type { LegalText } from "../legal-text";

export const en: LegalText = {
  meta: {
    title: "Terms of use: free, without warranty | OpenRainRadar",
    description:
      "The terms of OpenRainRadar: free to use, with no warranty about the weather. With the licences of the code (MIT) and the weather data (CC BY 4.0, CC BY-SA 4.0).",
  },
  title: "Terms.",
  lead: "Free and open source, without warranties.",
  clauses: [
    {
      title: "About OpenWeer",
      body: (
        <p>
          OpenRainRadar is the English name of OpenWeer, and OpenRegenradar the
          German one. These terms cover the websites and the apps under all
          three names. OpenWeer is a free, open-source weather platform for the
          Netherlands, Belgium, Germany and the UK. It is a personal project by
          Robert Keus and is offered on a non-profit basis. The source code is
          available under the{" "}
          <a
            href="https://opensource.org/license/mit"
            target="_blank"
            rel="noopener noreferrer"
          >
            MIT licence
          </a>{" "}
          on{" "}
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
      title: "Acceptance",
      body: (
        <p>
          By using OpenWeer (the website or one of the apps) you agree to these
          terms. Please don’t use OpenWeer if you disagree with them.
        </p>
      ),
    },
    {
      title: "No warranties",
      body: (
        <>
          <p>
            OpenWeer is provided “as is”. We do our best to show up-to-date
            weather information, but we give <strong>no warranties</strong>{" "}
            about the accuracy, completeness, timeliness or availability of the
            service. There is no service level agreement (SLA): downtime, errors
            in the forecast and outages can happen.
          </p>
          <p>
            For decisions on which lives or safety depend (aviation, shipping,
            emergency services, event safety) you must always consult official
            sources, such as the{" "}
            <a
              href="https://www.knmi.nl/nederland-nu/weer/waarschuwingen"
              target="_blank"
              rel="noopener noreferrer"
            >
              KNMI warnings
            </a>
            .
          </p>
        </>
      ),
    },
    {
      title: "Liability",
      body: (
        <p>
          To the extent permitted by law, OpenWeer (Robert Keus) is not liable
          for direct or indirect damage arising from the use of the service or
          from not being able to use it, including damage caused by weather
          forecasts or by the lack of them.
        </p>
      ),
    },
    {
      title: "Use and rate limiting",
      body: (
        <p>
          The API is meant for personal and non-commercial use. Automated bulk
          traffic, scraping of tile endpoints and other forms of excessive use
          can be blocked or rate-limited without prior notice.
        </p>
      ),
    },
    {
      title: "Credits",
      body: (
        <p>
          Weather data comes from{" "}
          <a
            href="https://www.knmi.nl"
            target="_blank"
            rel="noopener noreferrer"
          >
            KNMI
          </a>
          , the Dutch weather institute, under the{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.en"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC&nbsp;BY&nbsp;4.0 licence
          </a>
          . The radar and measurements in Germany come from Deutscher
          Wetterdienst (DWD), under the same licence. In the UK they come from
          the Met Office (© Crown copyright), under the{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/deed.en"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC&nbsp;BY-SA&nbsp;4.0 licence
          </a>
          . That licence also applies to the rain images and rain figures
          OpenWeer makes from them. OpenWeer is not part of these weather
          services and is not endorsed or sponsored by them.
        </p>
      ),
    },
    {
      title: "Changes",
      body: (
        <p>
          These terms can be changed at any time. The current version is always
          on this page, with the date it was last updated at the top.
        </p>
      ),
    },
    {
      title: "Applicable law",
      body: (
        <p>
          Dutch law applies to these terms. Disputes are submitted to the
          competent court in the Netherlands.
        </p>
      ),
    },
    {
      title: "Contact",
      body: (
        <p>
          Questions? <a href="mailto:info@openweer.nl">info@openweer.nl</a>.
        </p>
      ),
    },
    {
      title: "About this translation",
      body: (
        <p>
          This is a translation. If it differs from the{" "}
          <a href="/terms" hrefLang="nl">
            Dutch text
          </a>
          , the Dutch text counts.
        </p>
      ),
    },
  ],
};
