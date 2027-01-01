import { Link } from "~/i18n/Link";
import type { LegalText } from "../legal-text";

export const de: LegalText = {
  meta: {
    title: "Datenschutz: welche Daten wir verarbeiten | OpenWeer",
    description:
      "Die Datenschutzerklärung von OpenWeer: welche Daten wir verarbeiten und welche nicht, wie lange wir sie behalten und wie du deine Einwilligung widerrufst.",
  },
  title: <>Daten&shy;schutz.</>,
  lead: "Keine Konten, keine Werbung. Gemessen wird nur, wenn du es erlaubst.",
  clauses: [
    {
      title: "Kurz gesagt",
      body: (
        <p>
          OpenWeer ist eine Open-Source-Wetterplattform ohne Konten und ohne
          Werbung. Die Website misst mit Google Analytics, welche Seiten
          aufgerufen werden, aber nur, wenn du damit einverstanden bist. Die
          Apps messen nichts. Die Wetterdaten sind offene Daten von KNMI, DWD
          und Met Office.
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
            Keine Analyse-Cookies oder Skripte von Google ohne deine
            Einwilligung.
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
              <strong>Serverlogs:</strong> Unser Webserver (nginx) führt
              vorübergehend übliche Zugriffsprotokolle, um Missbrauch zu
              verhindern und die Zahl der Anfragen zu begrenzen. IP-Adressen
              werden nur dafür verwendet und keiner Person zugeordnet.
            </li>
            <li>
              <strong>Standort:</strong> Wenn du deinen Standort über den
              Browser teilst, nutzen wir ihn nur lokal auf deinem Gerät, um das
              Regenradar auf deine Position zu zentrieren. Deine genauen
              Koordinaten speichern wir nicht auf unserem Server.
            </li>
            <li>
              <strong>Einstellungen:</strong> Design (hell/dunkel), gewählter
              Ort, deine Cookie-Auswahl und ob du die App-Leiste geschlossen
              hast, werden im <code>localStorage</code> deines Browsers
              gespeichert. Diese Daten verlassen dein Gerät nicht.
            </li>
            <li>
              <strong>Google Analytics (nur mit deiner Einwilligung):</strong>{" "}
              Wählst du <em>Erlauben</em>, lädt die Website ein Skript von
              Google, das zwei Cookies setzt: <code>_ga</code> und{" "}
              <code>_ga_44XHTQJQE4</code>. Daran erkennt Google deinen Browser
              bei einem späteren Besuch wieder. Google verarbeitet für uns,
              welche Seiten du ansiehst, über welche Website du gekommen bist,
              die Art deines Geräts und Browsers und deinen ungefähren Standort
              anhand deiner IP-Adresse. Wir nutzen das nur, um OpenWeer zu
              verbessern; die Werbefunktionen sind ausgeschaltet. Google kann
              Daten auch außerhalb der EU verarbeiten.{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites?hl=de"
                target="_blank"
                rel="noopener noreferrer"
              >
                So geht Google mit den Daten um
              </a>
              .
            </li>
          </ul>

          <h3>iOS-App</h3>
          <ul>
            <li>
              <strong>Regenmitteilungen (optional):</strong> Wenn du
              Push-Mitteilungen einschaltest, speichert unser Server dein
              anonymes APNs-Gerätetoken zusammen mit den Koordinaten deiner
              Lieblingsorte. So können wir dich vor nahendem Regen warnen. Wir
              verknüpfen dieses Token nicht mit einem Namen, einer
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
              <strong>Standort:</strong> Dein aktueller Standort wird nur auf
              deinem Gerät verarbeitet, um Wetter und Radar für deine Position
              zu zeigen. Koordinaten, die für Wetterabfragen an unsere API
              gesendet werden, speichern wir nicht mit Bezug zu dir.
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
              <strong>Suche:</strong> Was du eintippst, um einen Ort zu suchen,
              geht an Nominatim, den Suchdienst von OpenStreetMap.
            </li>
            <li>
              <strong>Keine Tracking-SDKs:</strong> Auch diese App enthält keine
              Analyse-, Absturz- oder Werbe-SDKs von Dritten.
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
            Google Analytics: Die Cookies laufen ein Jahr nach deinem letzten
            Besuch ab. Google bewahrt aufgerufene Seiten zwei Monate und Daten
            über deinen Browser vierzehn Monate auf; danach bleiben nur
            Gesamtzahlen übrig.
          </li>
          <li>
            Gerätetokens für Push-Mitteilungen: solange du die Mitteilungen
            eingeschaltet hast und die App installiert ist. Löschst du die App
            oder schaltest du Push in der App aus, wird das Token aus unserer
            Datenbank gelöscht.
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
            <strong>Google Analytics:</strong> Klick unten auf einer beliebigen
            Seite auf <em>Cookies</em> und wähle <em>Ablehnen</em>. Die Cookies
            werden dann gelöscht und das Messen hört auf.
          </p>
          <p>
            <strong>Apps:</strong> Schalte Push-Mitteilungen in der App unter{" "}
            <em>Settings → Notifications → Rain notifications</em> aus oder
            lösche die App. In beiden Fällen wird dein Gerätetoken bei uns
            gelöscht. Den Zugriff auf deinen Standort entziehst du in den
            Einstellungen deines Handys.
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
