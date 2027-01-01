import { Link } from "~/i18n/Link";
import type { LegalText } from "../legal-text";

export const en: LegalText = {
  meta: {
    title: "Privacy: what data we process | OpenWeer",
    description:
      "The privacy policy of OpenWeer: which data we do and don’t process, how long we keep it and how you can withdraw your consent at any time.",
  },
  title: "Privacy.",
  lead: "No accounts, no ads. We only measure visits if you allow it.",
  clauses: [
    {
      title: "In short",
      body: (
        <p>
          OpenWeer is an open-source weather platform without accounts and
          without ads. The website uses Google Analytics to measure which pages
          are viewed, but only if you agree to it. The apps measure nothing.
          Weather data is open data from KNMI, DWD and the Met Office.
        </p>
      ),
    },
    {
      title: "What we don’t do",
      body: (
        <ul>
          <li>No user accounts, no login, no email addresses.</li>
          <li>No ads and no advertising networks.</li>
          <li>
            No analytics cookies or scripts from Google without your consent.
          </li>
          <li>No selling of data and no use of it for advertising.</li>
        </ul>
      ),
    },
    {
      title: "What we do process",
      body: (
        <>
          <h3>
            Website (openweer.nl, openweer.be, openregenradar.de and
            openrainradar.com)
          </h3>
          <ul>
            <li>
              <strong>Server logs:</strong> our web server (nginx) temporarily
              keeps standard access logs to prevent abuse and enforce rate
              limits. IP addresses are used only for that purpose and are not
              linked to a person.
            </li>
            <li>
              <strong>Location:</strong> if you share your location through the
              browser, we only use it locally on your device to centre the rain
              radar on your position. We don’t store your exact coordinates on
              our server.
            </li>
            <li>
              <strong>Preferences:</strong> theme (light/dark), chosen place,
              your cookie choice and whether you closed the app bar are stored
              in your browser’s <code>localStorage</code>. That data doesn’t
              leave your device.
            </li>
            <li>
              <strong>Google Analytics (only with your consent):</strong> if you
              choose <em>Allow</em>, the site loads a script from Google, which
              sets two cookies: <code>_ga</code> and <code>_ga_44XHTQJQE4</code>
              . Google uses them to recognise your browser on a later visit. On
              our behalf, Google processes which pages you view, which site you
              came from, your type of device and browser, and your approximate
              location based on your IP address. We only use this to improve
              OpenWeer; the advertising features are switched off. Google may
              also process data outside the EU.{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites?hl=en"
                target="_blank"
                rel="noopener noreferrer"
              >
                How Google handles the data
              </a>
              .
            </li>
          </ul>

          <h3>iOS app</h3>
          <ul>
            <li>
              <strong>Rain notifications (optional):</strong> if you switch on
              push notifications, our server stores your anonymous APNs device
              token together with the coordinates of your favourite places. That
              lets us warn you of approaching rain. We don’t link that token to
              a name, email address or Apple ID: it is an opaque identifier from
              Apple.
            </li>
            <li>
              <strong>Live Activity:</strong> while a shower is on your Lock
              Screen, our server keeps a separate anonymous code from Apple with
              the place of that shower, rounded to about a kilometre. That lets
              us update the Live Activity and remove it if it stays dry.
            </li>
            <li>
              <strong>Location:</strong> your current location is only processed
              on your device, to show the weather and radar for your position.
              Coordinates sent to our API for weather requests are not stored in
              a way that is linked to you.
            </li>
            <li>
              <strong>No tracking SDKs:</strong> the app contains no analytics,
              crash or advertising SDKs from third parties.
            </li>
          </ul>

          <h3>Android app</h3>
          <ul>
            <li>
              <strong>Location (optional):</strong> the app only asks for your
              approximate location. For a weather request it sends coordinates
              rounded to about a kilometre. They stay on the server for no
              longer than our server logs. Android itself looks up the name of
              your place.
            </li>
            <li>
              <strong>Rain notifications (optional):</strong> your phone checks
              for approaching rain itself. Your favourites and settings are only
              on your phone; there is no token and no account.
            </li>
            <li>
              <strong>Search:</strong> what you type to find a place goes to
              Nominatim, the search service of OpenStreetMap.
            </li>
            <li>
              <strong>No tracking SDKs:</strong> this app doesn’t contain any
              analytics, crash or advertising SDKs from third parties either.
            </li>
          </ul>

          <h3>Ask</h3>
          <p>
            If you ask the AI assistant a question, it goes through our server
            to GreenPT, which runs the AI model, together with the name of the
            place, the rounded coordinates and the rain forecast. We don’t keep
            your questions.
          </p>
        </>
      ),
    },
    {
      title: "How long we keep data",
      body: (
        <ul>
          <li>Server logs: at most 14 days, then deleted automatically.</li>
          <li>
            Google Analytics: the cookies expire one year after your last visit.
            Google keeps viewed pages for two months and data about your browser
            for fourteen months; after that only totals remain.
          </li>
          <li>
            Push device tokens: for as long as you have notifications switched
            on and the app installed. If you delete the app or switch off push
            in the app, the token is removed from our database.
          </li>
          <li>
            Live Activity: until it disappears from your Lock Screen, and
            normally never longer than eight hours.
          </li>
        </ul>
      ),
    },
    {
      title: "Withdrawing your consent",
      body: (
        <>
          <p>
            <strong>Google Analytics:</strong> click <em>Cookies</em> at the
            bottom of any page and choose <em>Refuse</em>. The cookies are then
            deleted and measuring stops.
          </p>
          <p>
            <strong>Apps:</strong> switch off push notifications in the app
            under <em>Settings → Notifications → Rain notifications</em>, or
            delete the app. In both cases your device token is removed from our
            server. You can withdraw access to your location in the settings of
            your phone.
          </p>
          <p>
            Do you want to see your data or have it deleted? Send us an email.
            You can also file a complaint with the Dutch data protection
            authority, the{" "}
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
          </a>{" "}
          under the{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.en"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC&nbsp;BY&nbsp;4.0 licence
          </a>
          . For Germany it comes from Deutscher Wetterdienst and for the UK from
          the Met Office, see the <Link to="/terms">terms</Link>. OpenWeer is
          not part of these weather services.
        </p>
      ),
    },
    {
      title: "Contact",
      body: (
        <p>
          Questions about privacy? Email{" "}
          <a href="mailto:privacy@openweer.nl">privacy@openweer.nl</a>.
        </p>
      ),
    },
    {
      title: "About this translation",
      body: (
        <p>
          This is a translation. If it differs from the{" "}
          <a href="/privacy" hrefLang="nl">
            Dutch text
          </a>
          , the Dutch text counts.
        </p>
      ),
    },
  ],
};
