import { Link } from "~/i18n/Link";
import type { LegalText } from "../legal-text";

export const de: LegalText = {
  meta: {
    title: "Datenschutz: welche Daten wir verarbeiten | OpenRegenradar",
    description:
      "Die Datenschutzerklärung von OpenRegenradar: welche Daten wir verarbeiten und welche nicht, wie lange wir sie behalten und wie du deine Einwilligung widerrufst.",
  },
  title: <>Daten&shy;schutz.</>,
  lead: "Keine Konten, keine Werbung, kein Tracking.",
  clauses: [
    {
      title: "Kurz gesagt",
      body: (
        <p>
          OpenRegenradar ist der deutsche Name von OpenWeer, einer
          Open-Source-Wetterplattform ohne Konten und ohne Werbung. Auf Englisch
          heißt sie OpenRainRadar. Diese Erklärung gilt für die Websites und die
          Apps unter allen drei Namen. Die Website und die Apps verfolgen dich
          nicht: Wir messen keine Besuche und setzen keine Cookies. Die
          Wetterdaten sind offene Daten von KNMI, DWD und Met Office.
        </p>
      ),
    },
    {
      title: "Was wir nicht tun",
      body: (
        <ul>
          <li>Keine Benutzerkonten, keine Anmeldung, keine E-Mail-Adressen.</li>
          <li>Keine Werbung und keine Werbenetzwerke.</li>
          <li>
            Keine Besucherstatistik, keine Cookies und keine Skripte von
            Dritten, die dich verfolgen.
          </li>
          <li>Kein Verkauf von Daten und keine Nutzung für Werbung.</li>
        </ul>
      ),
    },
    {
      title: "Was wir verarbeiten",
      body: (
        <>
          <h3>
            Website (openweer.nl, openweer.be, openregenradar.de und
            openrainradar.com)
          </h3>
          <ul>
            <li>
              <strong>Serverlogs:</strong> Unser Webserver führt vorübergehend
              übliche Zugriffsprotokolle, um Missbrauch zu verhindern und die
              Zahl der Anfragen zu begrenzen. IP-Adressen werden nur dafür
              verwendet und keiner Person zugeordnet.
            </li>
            <li>
              <strong>Standort:</strong> Wenn du deinen Standort über den
              Browser teilst, geht er an unseren Server, um Regen und Wetter
              abzurufen, und an Nominatim, um den Namen deines Ortes zu finden.
              Auf unserem Server steht er nur in den Serverlogs, gekürzt auf
              etwa einen Kilometer, und nicht länger, als wir diese aufbewahren.
            </li>
            <li>
              <strong>Einstellungen:</strong> Design (hell/dunkel), gewählter
              Ort und ob du die App-Leiste geschlossen hast, werden im{" "}
              <code>localStorage</code> deines Browsers gespeichert. Diese Daten
              verlassen dein Gerät nicht.
            </li>
          </ul>

          <h3>iOS-App</h3>
          <ul>
            <li>
              <strong>Regenmitteilungen (optional):</strong> Wenn du
              Push-Mitteilungen einschaltest, speichert unser Server dein
              APNs-Gerätetoken zusammen mit deinen Lieblingsorten: den Namen,
              den du ihnen gibst, die Koordinaten, gerundet auf etwa einen
              Kilometer, und deine Einstellungen für die Mitteilungen. Wir
              speichern auch die Sprache und die Version der App und wann du sie
              zuletzt geöffnet hast. So können wir dich vor nahendem Regen
              warnen. Wir verknüpfen dieses Token nicht mit einem Namen, einer
              E-Mail-Adresse oder einer Apple-ID: Es ist eine undurchsichtige
              Kennung von Apple.
            </li>
            <li>
              <strong>Live-Aktivität:</strong> Solange ein Schauer auf deinem
              Sperrbildschirm steht, bewahrt unser Server einen eigenen anonymen
              Code von Apple mit dem Ort dieses Schauers auf, gerundet auf etwa
              einen Kilometer. So können wir die Live-Aktivität aktualisieren
              und entfernen, wenn es trocken bleibt.
            </li>
            <li>
              <strong>Standort:</strong> Für eine Wetterabfrage sendet die App
              Koordinaten, die auf etwa einen Kilometer gerundet sind. Version
              2.0.0 und ältere senden sie auf etwa zehn Meter genau; in unseren
              Serverlogs kürzen wir sie. Sie bleiben höchstens so lange auf dem
              Server wie diese Logs. Der Name deines Ortes wird bei Apple
              abgefragt.
            </li>
            <li>
              <strong>Keine Tracking-SDKs:</strong> Die App enthält keine
              Analyse-, Absturz- oder Werbe-SDKs von Dritten.
            </li>
          </ul>

          <h3>Android-App</h3>
          <ul>
            <li>
              <strong>Standort (optional):</strong> Die App fragt nur nach
              deinem ungefähren Standort. Für eine Wetterabfrage sendet sie
              Koordinaten, die auf etwa einen Kilometer gerundet sind. Sie
              bleiben höchstens so lange auf dem Server wie unsere Serverlogs.
              Den Namen deines Ortes sucht Android selbst.
            </li>
            <li>
              <strong>Regenmitteilungen (optional):</strong> Dein Handy prüft
              selbst, ob Regen kommt. Deine Favoriten und Einstellungen liegen
              nur auf deinem Handy; es gibt kein Token und kein Konto.
            </li>
            <li>
              <strong>Keine Tracking-SDKs:</strong> Auch diese App enthält keine
              Analyse-, Absturz- oder Werbe-SDKs von Dritten.
            </li>
          </ul>

          <h3>Andere Dienste</h3>
          <ul>
            <li>
              <strong>Cloudflare:</strong> Die Websites und die Apps erreichen
              unseren Server über Cloudflare, das Missbrauch abwehrt. Cloudflare
              verarbeitet dafür deine IP-Adresse.
            </li>
            <li>
              <strong>Karte:</strong> Die Karte unter dem Radar kommt von
              OpenFreeMap. Dieser Dienst sieht deine IP-Adresse und den
              Kartenausschnitt, den du ansiehst.
            </li>
            <li>
              <strong>Suche:</strong> Was du auf der Website oder in einer App
              eintippst, um einen Ort zu suchen, geht an Nominatim, den
              Suchdienst von OpenStreetMap.
            </li>
          </ul>

          <h3>Frag nach</h3>
          <p>
            Stellst du dem KI-Assistenten eine Frage, geht sie mit dem Namen des
            Ortes, den gerundeten Koordinaten und der Regenvorhersage über
            unseren Server an GreenPT, das das KI-Modell betreibt. Wir bewahren
            deine Fragen nicht auf.
          </p>
        </>
      ),
    },
    {
      title: "Speicherdauer",
      body: (
        <ul>
          <li>Serverlogs: höchstens 14 Tage, danach automatisch gelöscht.</li>
          <li>
            Gerätetokens für Push-Mitteilungen und was dazugehört: solange die
            Regenmitteilungen in der App eingeschaltet sind und die App
            installiert ist. Schaltest du sie in der App aus, löschen wir alles
            sofort. Löschst du die App, erfahren wir das nur von Apple. Darum
            senden wir einem Gerät, von dem wir eine Woche nichts gehört haben,
            eine unsichtbare Nachricht, höchstens einmal pro Woche. Meldet
            Apple, dass die App weg ist, löschen wir alles.
          </li>
          <li>
            Live-Aktivität: bis sie von deinem Sperrbildschirm verschwindet, und
            normalerweise nie länger als acht Stunden.
          </li>
        </ul>
      ),
    },
    {
      title: "Einwilligung widerrufen",
      body: (
        <>
          <p>
            <strong>Apps:</strong> Schalte Push-Mitteilungen in der App unter{" "}
            <em>Settings → Notifications → Rain notifications</em> aus oder
            lösche die App. Schaltest du sie aus, löschen wir dein Gerätetoken
            und deine Favoriten sofort von unserem Server; nach dem Löschen der
            App tun wir das, sobald Apple es uns mitteilt. Schaltest du
            Mitteilungen nur in den Einstellungen deines iPhones aus, bleibt das
            Token gespeichert. Den Zugriff auf deinen Standort entziehst du in
            den Einstellungen deines Handys.
          </p>
          <p>
            Möchtest du Daten einsehen oder löschen lassen? Schreib uns eine
            E-Mail. Du kannst dich auch bei der niederländischen
            Datenschutzbehörde beschweren, der{" "}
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
      title: "Quellen",
      body: (
        <p>
          Die Wetterdaten kommen vom{" "}
          <a
            href="https://www.knmi.nl"
            target="_blank"
            rel="noopener noreferrer"
          >
            KNMI
          </a>{" "}
          unter der{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.de"
            target="_blank"
            rel="noopener noreferrer"
          >
            Lizenz CC&nbsp;BY&nbsp;4.0
          </a>
          . Für Deutschland kommen sie vom Deutschen Wetterdienst und für
          Großbritannien vom Met Office, siehe{" "}
          <Link to="/terms">Nutzungsbedingungen</Link>. OpenWeer ist kein Teil
          dieser Wetterdienste.
        </p>
      ),
    },
    {
      title: "Kontakt",
      body: (
        <p>
          Fragen zum Datenschutz? Schreib an{" "}
          <a href="mailto:privacy@openweer.nl">privacy@openweer.nl</a>.
        </p>
      ),
    },
    {
      title: "Zu dieser Übersetzung",
      body: (
        <p>
          Dies ist eine Übersetzung. Weicht sie vom{" "}
          <a href="/privacy" hrefLang="nl">
            niederländischen Text
          </a>{" "}
          ab, gilt der niederländische Text.
        </p>
      ),
    },
  ],
};
