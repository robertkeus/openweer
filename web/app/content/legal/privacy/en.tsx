import { Link } from "~/i18n/Link";
import type { LegalText } from "../legal-text";

export const en: LegalText = {
  meta: {
    title: "Privacy: what data we process | OpenRainRadar",
    description:
      "The privacy policy of OpenRainRadar: which data we do and don’t process, how long we keep it and how you can withdraw your consent at any time.",
  },
  title: "Privacy.",
  lead: "No accounts, no ads, no tracking.",
  clauses: [
    {
      title: "In short",
      body: (
        <p>
          OpenRainRadar is the English name of OpenWeer, an open-source weather
          platform without accounts and without ads. In German it is called
          OpenRegenradar. This policy covers the websites and the apps under all
          three names. The website and the apps don’t track you: we don’t
          measure visits and set no cookies. Weather data is open data from
          KNMI, DWD and the Met Office.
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
            No visitor statistics, no cookies and no third-party scripts that
            follow you.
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
              <strong>Server logs:</strong> our web server temporarily keeps
              standard access logs to prevent abuse and enforce rate limits. IP
              addresses are used only for that purpose and are not linked to a
              person.
            </li>
            <li>
              <strong>Location:</strong> if you share your location through the
              browser, it goes to our server to fetch the rain and the weather,
              and to Nominatim to find the name of your place. On our server it
              is only in the server logs, cut down to about a kilometre, for no
              longer than we keep those.
            </li>
            <li>
              <strong>Preferences:</strong> theme (light/dark), chosen place and
              whether you closed the app bar are stored in your browser’s{" "}
              <code>localStorage</code>. That data doesn’t leave your device.
            </li>
          </ul>

          <h3>iOS app</h3>
          <ul>
            <li>
              <strong>Rain notifications (optional):</strong> if you switch on
              push notifications, our server stores your APNs device token
              together with your favourite places: the name you give them, the
              coordinates, rounded to about a kilometre, and your alert
              settings. We also keep the language and version of the app and
              when you last opened it. That lets us warn you of approaching
              rain. We don’t link that token to a name, email address or Apple
              ID: it is an opaque identifier from Apple.
            </li>
            <li>
              <strong>Live Activity:</strong> while a shower is on your Lock
              Screen, our server keeps a separate anonymous code from Apple with
              the place of that shower, rounded to about a kilometre. That lets
              us update the Live Activity and remove it if it stays dry.
            </li>
            <li>
              <strong>Location:</strong> for a weather request the app sends
              coordinates rounded to about a kilometre. Version 2.0.0 and older
              send them to within about ten metres; we cut them down in our
              server logs. They stay on the server for no longer than those
              logs. The name of your place is looked up with Apple.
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
              <strong>No tracking SDKs:</strong> this app doesn’t contain any
              analytics, crash or advertising SDKs from third parties either.
            </li>
          </ul>

          <h3>Other services</h3>
          <ul>
            <li>
              <strong>Cloudflare:</strong> the websites and the apps reach our
              server through Cloudflare, which keeps abuse out. Cloudflare
              processes your IP address for that.
            </li>
            <li>
              <strong>Map:</strong> the map under the radar comes from
              OpenFreeMap. That service sees your IP address and the part of the
              map you look at.
            </li>
            <li>
              <strong>Search:</strong> what you type on the website or in an app
              to find a place goes to Nominatim, the search service of
              OpenStreetMap.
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
            Push device tokens and what belongs to them: for as long as rain
            notifications are switched on in the app and the app is installed.
            If you switch them off in the app, we delete everything at once. If
            you delete the app, only Apple can tell us. That is why we send a
            device we haven’t heard from in a week an invisible message, at most
            once a week. When Apple reports that the app is gone, we delete
            everything.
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
            <strong>Apps:</strong> switch off push notifications in the app
            under <em>Settings → Notifications → Rain notifications</em>, or
            delete the app. If you switch them off, we delete your device token
            and your favourites from our server at once; after you delete the
            app, we do so as soon as Apple tells us. If you only switch off
            notifications in the settings of your iPhone, the token stays. You
            can withdraw access to your location in the settings of your phone.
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
