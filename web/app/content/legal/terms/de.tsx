import type { LegalText } from "../legal-text";

export const de: LegalText = {
  meta: {
    title: "Nutzungsbedingungen: gratis, ohne Gewähr | OpenRegenradar",
    description:
      "Die Nutzungsbedingungen von OpenRegenradar: gratis, ohne Gewähr für das Wetter. Mit der Lizenz des Codes (MIT) und der Wetterdaten (CC BY 4.0 und CC BY-SA 4.0).",
  },
  title: <>Bedin&shy;gungen.</>,
  lead: "Gratis und Open Source, ohne Gewähr.",
  clauses: [
    {
      title: "Über OpenWeer",
      body: (
        <p>
          OpenRegenradar ist der deutsche Name von OpenWeer, OpenRainRadar der
          englische. Diese Bedingungen gelten für die Websites und die Apps
          unter allen drei Namen. OpenWeer ist eine kostenlose
          Open-Source-Wetterplattform für die Niederlande, Belgien, Deutschland
          und Großbritannien. Sie ist ein persönliches Projekt von Robert Keus
          und wird ohne Gewinnabsicht angeboten. Der Quellcode steht unter der{" "}
          <a
            href="https://opensource.org/license/mit"
            target="_blank"
            rel="noopener noreferrer"
          >
            MIT-Lizenz
          </a>{" "}
          auf{" "}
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
      title: "Zustimmung",
      body: (
        <p>
          Wenn du OpenWeer nutzt (die Website oder eine der Apps), stimmst du
          diesen Bedingungen zu. Nutze OpenWeer nicht, wenn du nicht damit
          einverstanden bist.
        </p>
      ),
    },
    {
      title: "Keine Gewähr",
      body: (
        <>
          <p>
            OpenWeer wird so angeboten, wie es ist („as is“). Wir tun unser
            Bestes, um aktuelle Wetterinformationen zu zeigen, geben aber{" "}
            <strong>keine Gewähr</strong> für Richtigkeit, Vollständigkeit,
            Aktualität oder Verfügbarkeit des Dienstes. Es gibt keine
            zugesicherte Verfügbarkeit (SLA): Ausfälle, Fehler in der Vorhersage
            und Störungen können vorkommen.
          </p>
          <p>
            Bei Entscheidungen, von denen Leben oder Sicherheit abhängen
            (Luftfahrt, Schifffahrt, Rettungsdienste, Sicherheit bei
            Veranstaltungen), musst du immer offizielle Quellen nutzen, zum
            Beispiel die{" "}
            <a
              href="https://www.knmi.nl/nederland-nu/weer/waarschuwingen"
              target="_blank"
              rel="noopener noreferrer"
            >
              Warnungen des KNMI
            </a>
            .
          </p>
        </>
      ),
    },
    {
      title: "Haftung",
      body: (
        <p>
          Soweit gesetzlich zulässig, haftet OpenWeer (Robert Keus) nicht für
          direkte oder indirekte Schäden, die daraus entstehen, dass der Dienst
          genutzt wird oder nicht genutzt werden kann, auch nicht für Schäden
          durch Wettervorhersagen oder deren Ausbleiben.
        </p>
      ),
    },
    {
      title: "Nutzung und Begrenzung",
      body: (
        <p>
          Die API ist für die persönliche und nicht kommerzielle Nutzung
          gedacht. Automatisierter Massenverkehr, das Auslesen der Kartenkacheln
          und andere übermäßige Nutzung können ohne Ankündigung gesperrt oder
          begrenzt werden.
        </p>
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
          </a>
          , dem niederländischen Wetterdienst, unter der{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.de"
            target="_blank"
            rel="noopener noreferrer"
          >
            Lizenz CC&nbsp;BY&nbsp;4.0
          </a>
          . Radar und Messwerte in Deutschland kommen vom Deutschen Wetterdienst
          (DWD), unter derselben Lizenz. In Großbritannien kommen sie vom Met
          Office (© Crown copyright), unter der{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/deed.de"
            target="_blank"
            rel="noopener noreferrer"
          >
            Lizenz CC&nbsp;BY-SA&nbsp;4.0
          </a>
          . Sie gilt auch für die Regenbilder und Regenmengen, die OpenWeer
          daraus macht. OpenWeer ist kein Teil dieser Wetterdienste und wird von
          ihnen weder empfohlen noch gesponsert.
        </p>
      ),
    },
    {
      title: "Änderungen",
      body: (
        <p>
          Diese Bedingungen können jederzeit geändert werden. Die aktuelle
          Fassung steht immer auf dieser Seite, mit dem Datum der letzten
          Aktualisierung oben.
        </p>
      ),
    },
    {
      title: "Anwendbares Recht",
      body: (
        <p>
          Für diese Bedingungen gilt niederländisches Recht. Streitigkeiten
          werden dem zuständigen Gericht in den Niederlanden vorgelegt.
        </p>
      ),
    },
    {
      title: "Kontakt",
      body: (
        <p>
          Fragen? <a href="mailto:info@openweer.nl">info@openweer.nl</a>.
        </p>
      ),
    },
    {
      title: "Zu dieser Übersetzung",
      body: (
        <p>
          Dies ist eine Übersetzung. Weicht sie vom{" "}
          <a href="/terms" hrefLang="nl">
            niederländischen Text
          </a>{" "}
          ab, gilt der niederländische Text.
        </p>
      ),
    },
  ],
};
