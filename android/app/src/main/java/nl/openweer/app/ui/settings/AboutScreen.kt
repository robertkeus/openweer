package nl.openweer.app.ui.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import nl.openweer.app.text.appName
import nl.openweer.app.text.tr
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.Page
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.SubScreen

/** Where the data comes from, what the app is made of, and who deserves credit. */
@Composable
fun AboutScreen(onBack: () -> Unit) = SubScreen(tr("Hoe is dit gebouwd", "How it's built"), onBack) {
    val name = appName()
    Page(spacing = 20) {
        Copy(tr("Een korte blik achter de schermen van $name.", "A short look behind the scenes of $name."), Modifier.padding(top = 20.dp))
        Chapter(
            tr("Data", "Data"),
            tr(
                "In en rond Nederland komt de regen uit de open radardata van het KNMI, elke vijf minuten ververst. Voor langere voorspellingen gebruiken we het uurmodel HARMONIE-AROME, en na twee dagen het ECMWF. Buiten het bereik van het KNMI, in het grootste deel van Duitsland, gebruiken we de radar en het model ICON-D2 van de Deutscher Wetterdienst (DWD), die we voor de kaart bewerken. In het Verenigd Koninkrijk komen de radar en de regenverwachting van het Britse Met Office, ook bewerkt voor de kaart. Het KNMI en de DWD publiceren hun data onder de licentie CC BY 4.0. Radar en regenverwachting voor het Verenigd Koninkrijk: © Met Office, CC BY-SA 4.0 (Crown copyright). $name is geen onderdeel van het KNMI, de DWD of het Met Office.",
                "In and around the Netherlands, rain comes from KNMI's open radar data, refreshed every five minutes. Longer forecasts use the hourly model HARMONIE-AROME, and ECMWF after two days. Beyond KNMI's reach, in most of Germany, we use the radar and the ICON-D2 model of the Deutscher Wetterdienst (DWD), adapted for the map. In the United Kingdom, the radar and the rain forecast are the Met Office's, also adapted for the map. KNMI and DWD publish their data under the CC BY 4.0 license. UK radar and rain forecast: © Met Office, CC BY-SA 4.0 (Crown copyright). $name is not part of KNMI, DWD or the Met Office.",
            ),
        )
        Chapter(
            tr("Kaart, letters en iconen", "Map, type and icons"),
            tr(
                "Kaart: OpenFreeMap © OpenMapTiles, gegevens © OpenStreetMap, getekend door MapLibre. Omtrekken in de widgets: Natural Earth. Letters: Archivo en Geist Mono, onder de SIL Open Font License. Iconen: IBM Carbon, onder Apache 2.0.",
                "Map: OpenFreeMap © OpenMapTiles, data © OpenStreetMap, drawn by MapLibre. Outlines in the widgets: Natural Earth. Type: Archivo and Geist Mono, under the SIL Open Font License. Icons: IBM Carbon, under Apache 2.0.",
            ),
        )
        Chapter(
            tr("Stack", "Stack"),
            tr(
                "De backend is een FastAPI-service in Python die de weerdata verwerkt en een kleine publieke API serveert. Deze app is geschreven in Kotlin met Jetpack Compose. Alles draait in Docker op één Linux-server.",
                "The backend is a FastAPI service in Python that processes the weather data and serves a small public API. This app is written in Kotlin with Jetpack Compose. Everything runs in Docker on a single Linux server.",
            ),
        )
        Chapter(
            tr("Open source", "Open source"),
            tr(
                "$name is open source onder de MIT-licentie. De volledige broncode staat op github.com/robertkeus/OpenRainRadar. Feedback en bijdragen zijn welkom.",
                "$name is open source under the MIT license. The full source code is at github.com/robertkeus/OpenRainRadar. Feedback and contributions are welcome.",
            ),
        )
    }
}

@Composable
private fun Chapter(title: String, text: String) = Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
    Rule(soft = true)
    Display(title, 20, Modifier.semantics { heading() })
    Copy(text)
}
