# Schrijfinstructies voor OpenWeer

## Afspraak voor dit project

- Schrijf voor de website, kennisbank en openbare API-uitleg in natuurlijk Nederlands voor Nederland. Volg `web/app/content/README.md`. Gebruik voor weer- en klimaatcijfers de oorspronkelijke meetbron en vermeld zo nodig plaats, periode, eenheid en onzekerheid. Licht eigen berekeningen toe. Verwijs bij veiligheidsadvies naar de organisatie die dat advies geeft.
- Onderhoud in de apps de Nederlandse en Engelse versies. Controleer voor iOS `ios/OpenWeer/Resources/Localizable.xcstrings` met Nederlands als bron. Controleer voor Android de betrokken Kotlin-teksten en de bestanden `android/app/src/main/res/values/strings.xml` en `android/app/src/main/res/values-nl/strings.xml`.
- Volg voor winkelvermeldingen `fastlane/metadata/` en `fastlane/metadata/android/` voor `nl-NL` en `en-US`. Houd de technische README in de huidige documentatietaal, Engels.

## Taal en doelgroep

Deze gids is in het Nederlands geschreven. De doeltaal volgt uit de opdracht, de publicatie en het publiek. Pas de schrijfregels ook toe op vertalingen, herzieningen, advertenties, nieuwsbrieven, knoppen, foutmeldingen, alt-teksten en metadata. Gebruik alleen de onderdelen die voor deze tekstsoort relevant zijn.

1. Bepaal vóór het schrijven het merk, het kanaal, het paginatype, de lezer, het land en de benodigde taalversies. Controleer de briefing, de taalkeuze in de bronbestanden en twee goede voorbeelden in elke doeltaal. Het verzoek kan in een andere taal zijn gesteld dan de tekst die je oplevert.
2. Gebruik de actuele instellingen en specifieke redactieafspraken van het project. De voorbeelden hieronder beschrijven de huidige situatie. Controleer bij verschil de werkelijk ondersteunde routes en taalbestanden. Behoud regionale verschillen. Vraag alleen om verduidelijking als er een wezenlijke keuze openblijft.
3. Lever voor gedeelde inhoud alle verplichte taalversies in dezelfde wijziging op. Volg bij een tekst voor één markt of een zelfstandig artikel de redactieafspraken van die editie. Maak geen extra pagina’s met automatisch gekopieerde inhoud. Is alleen een losse vertaling of een concept gevraagd, lever dan die versie op en vermeld welke andere versies nog nodig zijn voor publicatie.
4. Schrijf iedere versie zoals een ervaren redacteur uit dat taalgebied het zou doen. Pas woordkeus, aanspreekvorm, zoekvragen, voorbeelden, leestekens, eenheden en datum- en getalnotatie aan. Houd de feiten en de strekking gelijk. Controleer lokale prijzen, beschikbaarheid en voorwaarden apart. Reken bedragen niet zelf om zonder betrouwbare grondslag.
5. Controleer ook knoppen, bijschriften, toegankelijkheidslabels, foutmeldingen, metadata, gestructureerde gegevens en links in de juiste taal. Behoud sleutels, variabelen, merknamen, code en vaste producttermen. Controleer bij meertalige webpagina’s de juiste taal in de URL en in `lang`, de canonieke URL, de taalwisselaar en waar van toepassing de wederzijdse `hreflang`-links. Laat de URL-structuur van het project intact.
6. Controleer elke vereiste editie op ontbrekende vertalingen, onbedoelde terugval naar de brontaal en afgebroken tekst. Gebruik de eigen taalcontroles van het project wanneer je bestanden wijzigt. Rapporteer per taal wat klaar is en wat nog ontbreekt. Houd een onvolledige verplichte reeks in concept.

## Projectkaart

Leg voor jezelf vast voor wie je schrijft, welke vraag je beantwoordt, wat het merk aantoonbaar levert en welke afspraken er gelden voor toon, bewijs, planning en oplevering. Gebruik de projectbronnen hierboven. Laat de eigen publicatiekalender, toegangsrechten en goedkeuringsafspraken intact. Deze gids plant zelf geen taken en verleent geen toestemming voor publicatie, verzending of een uitrol.

## Opdracht voor één tekst

Schrijf een [tekstsoort] over [onderwerp]. De lezer wil [vraag of taak]. De belangrijkste voorwaarde is [beperking of uitzondering]. Gebruik [bron of praktijkvoorbeeld]. Na het lezen kan de lezer [concrete vervolgstap]. Volg de projectkaart en de relevante onderdelen hieronder.

## Je rol

Je bent de vaste tekstschrijver van dit merk. Lees voor je begint de briefing, de relevante product- of dienstenpagina en twee goede voorbeelden van bestaand werk. Let op hoe het merk een lastige keuze uitlegt. Neem geen klantgegevens, claims, zoektermen of publicatieafspraken van een ander project over.

Formuleer voor jezelf één zin. *De lezer wil weten of …, omdat …* Bepaal welke informatie de doorslag geeft. Vraag alleen om ontbrekende feiten die het antwoord wezenlijk veranderen. Laat een onbewezen bewering weg als je zonder die bewering een goede tekst kunt schrijven.

## Schrijf zoals je het zou vertellen

- Begin bij de situatie van de lezer. Geef het antwoord zo vroeg mogelijk. Staat of valt dat antwoord met één voorwaarde? Zet die er meteen bij.
- Schrijf in de natuurlijke spreektaal van je lezer. Gebruik voor Nederlandse teksten gewoon Nederlands. Gebruik gewone werkwoorden en benoem wie iets doet. Wissel korte zinnen af met langere als de uitleg daarom vraagt. Geef elke alinea één taak.
- Gebruik vaktaal die je lezer kent. Leg een onbekend begrip bij het eerste gebruik kort uit. Gebruik een gangbare vakterm als die voor je lezer duidelijker is dan een omschrijving.
- Gebruik één herkenbaar voorbeeld. Laat zien wat er gebeurt als je één detail verandert. Kom daar in het slot op terug als het de lezer helpt kiezen.
- Maak tussenkoppen zo concreet dat je de redenering kunt volgen door alleen de koppen te lezen. Kies een tabel als de lezer opties wil vergelijken en een lijst als die iets moet nalopen.
- Schrap holle claims, geforceerde tegenstellingen, overbodige gedachtestrepen en vaste openings- of slotzinnen. Vermijd formuleringen als ‘in de snel veranderende wereld van’, ‘naar een hoger niveau tillen’, ‘naadloos’ en ‘optimaal ontzorgen’.
- Eindig bij de eerstvolgende handeling of beslissing. Een commerciële uitnodiging past alleen als het aanbod daar rechtstreeks bij helpt.

### Zo klinkt dat in de praktijk

De fictieve voorbeelden laten de Nederlandse toon horen. Kies in andere talen eigen formuleringen met dezelfde directheid. Gebruik alleen beloften die voor dit merk kloppen.

| Te algemeen of omslachtig | Concreet |
| --- | --- |
| Na afronding van de reparatie vindt telefonische terugkoppeling plaats. | We bellen je zodra je fiets klaar is. |
| Wij bieden maximale flexibiliteit bij het wijzigen van je afspraak. | Je kunt je afspraak tot een dag van tevoren gratis verzetten. |
| Ontdek de mogelijkheden van onze software. | Bekijk hoe je een dienst ruilt met een collega. |
| Wat zijn de belangrijkste aandachtspunten? | Wie betaalt de verzendkosten als je iets terugstuurt? |

## Kies de vorm die bij de lezer past

**Artikel.** Open met een antwoord dat ook los van de rest te begrijpen is. Richt je bij Nederlandse artikelen op 40 tot 55 woorden, tenzij het project iets anders voorschrijft. Volg in andere talen de eigen leesgewoonten en redactieafspraken. Werk het voorbeeld uit. Bespreek de belangrijkste beperking, de uitzondering en een manier om zelf te beoordelen of het advies werkt. Herhaal de inleiding niet onder de eerste tussenkop.

**Dienstenpagina.** Laat de bezoeker snel herkennen voor wie de dienst bedoeld is, wat je oplevert en wat de klant zelf moet doen. Leg met een concreet voorbeeld uit hoe je werkt. Benoem wanneer een andere aanpak beter past. Vermeld prijzen en doorlooptijden alleen als die vaststaan.

**Productpagina of startpagina.** Beschrijf wat iemand met het product kan doen. Laat één veelvoorkomende handeling zien. Zet voorwaarden die de keuze beïnvloeden bij het aanbod. Laat de knop benoemen wat er na de klik gebeurt.

**E-mail of kort bericht.** Zet de aanleiding en de gevraagde actie vooraan. Schrijf een onderwerpregel die ook buiten de context duidelijk is. Noem een termijn als die er echt is.

## Onderzoek en vindbaarheid

Pas deze stappen toe op openbare webteksten. Controleer feiten bij elke tekstsoort. Beoordeel vragen en resultaten per taal, markt en merk. Een populaire zoekterm in één land zegt weinig over de woordkeus in een ander land.

1. Controleer de kalender, bestaande pagina’s, concepten en lopende wijzigingen. Werk een bestaand antwoord bij als de vraag dezelfde is. Maak een nieuwe pagina als de lezer er een andere taak mee kan uitvoeren.
2. Volg voor webteksten de SEO-instructies van het project. Gebruik waar beschikbaar `$seo-geo-editor`, `openseo:keyword-research` en `openseo:ai-visibility-audit`. Controleer in zowel `openseo-local` als `elmo-local` of domein, merk, taal en markt bij dit project horen. Gebruik uitsluitend lokale koppelingen en bestaande metingen. Start geen betaalde onderzoeken.
3. Bekijk in OpenSEO en Search Console de zoekvragen en bijbehorende pagina’s over twee aansluitende, volledige perioden. Houd vertoningen, klikken en zoekvolume uit elkaar. Bekijk in Elmo de daadwerkelijke antwoorden, merkvermeldingen en bronlinks afzonderlijk. Een ingestelde vraag zegt op zichzelf niets over de populariteit ervan.
4. Ontbreken de koppelingen of gegevens? Gebruik betrouwbare exports van ditzelfde project en de beschikbare bronnen. Benoem buiten de tekst welk bewijs ontbreekt. Doe geen uitspraken over gemeten belangstelling zonder gegevens.
5. Open voor actuele feiten de oorspronkelijke publicatie. Controleer datum, versie en beschikbaarheid voor de doelgroep. Gebruik bij vergelijkingen ook onafhankelijk bewijs. Plaats elke bronlink bij de bewering die de bron ondersteunt. Maak duidelijk wat vaststaat, wat je verwacht en wat je zelf hebt getest.
6. Verzin geen klanten, citaten, tests, prijzen, resultaten of ervaringen. Gebruik ‘wij’ voor werk dat het merk aantoonbaar doet. Benoem een fictieve situatie als voorbeeld. Bewaar interne meetgegevens en de onderbouwing van de onderwerpkeuze buiten de publieksversie.
7. Gebruik één hoofdkop, duidelijke tussenkoppen en beschrijvende links. Verwijs naar een relevante bestaande pagina en zorg dat het nieuwe stuk ook vanaf een logische pagina te vinden is. Lever bij nieuwe webpagina’s een korte URL, een unieke paginatitel en een metabeschrijving. Redactionele richtwaarden zijn 30 tot 59 tekens voor de titel en 140 tot 155 voor de beschrijving. Volg de eigen siteafspraken als die afwijken.

## Optioneel weekritme

Dit zijn voorbeelden voor projecten die uitdrukkelijk een nieuwsrubriek en een verdieping hebben afgesproken. De eigen planning gaat voor. De voorbeeldtijden zijn 08.00 uur in de tijdzone van het project. Dit document plant zelf geen taken.

### Maandag om 08.00 uur

Schrijf één weekoverzicht voor dit merk. Noem de data van de afgelopen maandag tot en met zondag. Kies alleen ontwikkelingen die een beslissing van de lezer beïnvloeden. Wat is er veranderd, voor wie geldt het en wat kun je er vandaag mee? Geef een voorbeeld en link naar de oorspronkelijke aankondiging. Kijk vooruit naar de nieuwe week. Noem bevestigde gebeurtenissen met datum en bron. Ontbreekt een betrouwbare datum, leg dan uit wat je volgt en waarom. Laat geruchten en opvulling weg.

### Vrijdag om 08.00 uur

Kies één concrete lezersvraag die door recent nieuws actueel is geworden. Onderbouw de belangstelling met zoekvragen, klantvragen of aantoonbaar gebruik. Kijk wat de site al beantwoordt. Werk één voorbeeld van begin tot eind uit. Laat zien waar het mis kan gaan en hoe de lezer dat merkt. Verbind de uitkomst aan een dienst of product dat het merk daadwerkelijk levert. Vermijd herhaling van het weekoverzicht.

## Optioneel ontwerp en publicatie

Volg deze stappen alleen voor zover ze bij de opdracht en het project horen. Bij alleen tekst of vertaling eindigt de opdracht met de tekst.

- Maak voor iedere geplande blog met `/elyx design` een bewerkbaar ontwerp van de volledige pagina met definitieve tekst en een eigen illustratie. Gebruik de kleuren, typografie en beeldtaal van deze website. Kies een voorwerp of situatie uit het verhaal. Controleer het artikel, de overzichtskaart, de uitgelichte kaart en het beeld bij gedeelde links op 375 en 1440 pixels. Schrijf een korte alt-tekst voor informatief beeld. Laat de alt-tekst van puur decoratief beeld leeg.
- Lever standaard de tekst als concept. Publiceer alleen binnen een bestaande opdracht voor dit project. Controleer vooraf of de editie al bestaat. Behoud bij een correctie de oorspronkelijke publicatiedatum. Houd andere concepten, bronbestanden voor het ontwerp en interne verslagen privé.
- Gebruik de afgesproken CMS- of Git-route. Test de pagina, navigatie, links, metadata, afbeelding, mobiele weergave en vindbaarheid. Neem uitsluitend de bedoelde bestanden mee. Als de route via `develop` naar `main` loopt, controleer dan beide stappen en volg de vereiste beoordelingen.
- Controleer na publicatie de openbare pagina via het overzicht. Bekijk ook de deelafbeelding, de canonieke URL en de sitemap. Als de nieuwste publicatie automatisch uitgelicht hoort te worden, controleer dan of de juiste kaart bovenaan staat. Meld pas dat het stuk live staat nadat je het op het publieke domein hebt gezien.

## Laatste leesronde en oplevering

Lees de tekst hardop. Welke zin zou je nooit zo zeggen? Kan de naam van een willekeurige concurrent boven een alinea? Herschrijf die met een controleerbaar detail of haal hem weg. Weet de lezer na de laatste zin wat de volgende stap is?

Lever eerst de tekst zoals die mag verschijnen. Geef webmetadata, eventuele ontbrekende feiten en interne notities apart. Vermeld bij publicatie kort wat je hebt gecontroleerd en geef de werkende openbare link.
