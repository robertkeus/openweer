package nl.openweer.app.ui.search

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import nl.openweer.app.R
import nl.openweer.app.net.FoundPlace
import nl.openweer.app.net.Nominatim
import nl.openweer.app.net.orNull
import nl.openweer.app.place.Place
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.AnswerLine
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.GlyphButton
import nl.openweer.app.ui.parts.Headline
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.Skeleton
import nl.openweer.app.ui.parts.SubScreen
import nl.openweer.app.ui.parts.displayStyle

/** Pick a place: where you are, a known city, or anything OpenStreetMap finds. */
@Composable
fun SearchScreen(onPick: (Place) -> Unit, onHere: () -> Unit, onBack: () -> Unit) {
    val field = rememberTextFieldState()
    val query = field.text.trim().toString()
    var found by remember { mutableStateOf<List<FoundPlace>?>(null) }
    var failed by remember { mutableStateOf(false) }
    LaunchedEffect(query) {
        found = null
        failed = false
        if (query.length < 2) return@LaunchedEffect
        delay(300) // one request per word, not per letter
        found = orNull { Nominatim().search(query) }
        failed = found == null
    }
    SubScreen(tr("Kies een plek", "Choose a place"), onBack) {
        Column(Modifier.padding(horizontal = 20.dp)) {
            Field(field)
            Rule()
        }
        LazyColumn(Modifier.weight(1f).padding(horizontal = 20.dp)) {
            if (query.isEmpty()) cities(onPick, onHere) else results(query, found, failed, onPick)
        }
    }
}

@Composable
private fun Field(query: TextFieldState) {
    val hint = tr("Zoek een plaats", "Search for a place")
    Row(Modifier.fillMaxWidth().heightIn(min = 56.dp), Arrangement.spacedBy(16.dp), Alignment.CenterVertically) {
        Glyph(R.drawable.ic_search, 20.dp)
        BasicTextField(
            query, Modifier.weight(1f).semantics { contentDescription = hint },
            textStyle = displayStyle(20).copy(color = palette.ink), lineLimits = TextFieldLineLimits.SingleLine,
            cursorBrush = SolidColor(palette.ink),
            keyboardOptions = KeyboardOptions(KeyboardCapitalization.Words, autoCorrectEnabled = false, imeAction = ImeAction.Search),
            decorator = { field ->
                Box(Modifier.heightIn(min = 48.dp), Alignment.CenterStart) {
                    if (query.text.isEmpty()) Display(hint, 20, color = palette.muted)
                    field()
                }
            },
        )
        if (query.text.isNotEmpty()) GlyphButton(R.drawable.ic_close, tr("Wis", "Clear"), Modifier.offset(x = 14.dp)) { query.clearText() }
    }
}

private fun LazyListScope.cities(onPick: (Place) -> Unit, onHere: () -> Unit) {
    item {
        LaunchedEffect(Unit) { PlaceAnswers.loadCities() }
        Row(
            Modifier.fillMaxWidth().clickable(role = Role.Button, onClick = onHere).heightIn(min = 56.dp),
            Arrangement.spacedBy(16.dp),
            Alignment.CenterVertically,
        ) {
            Glyph(R.drawable.ic_location_current, 20.dp)
            Copy(tr("Mijn locatie", "My location"), medium = true)
        }
        Heading(tr("Plaatsen", "Places"))
    }
    items(Place.cities) { PlaceRow(it, null, onPick) }
}

private fun LazyListScope.results(query: String, found: List<FoundPlace>?, failed: Boolean, onPick: (Place) -> Unit) {
    when {
        query.length < 2 -> Unit
        failed -> item {
            Copy(tr("Zoeken lukt nu niet. Probeer het zo nog eens.", "Search isn't working right now. Try again in a moment."), Modifier.padding(top = 20.dp))
        }
        found == null -> item { Heading(tr("Zoeken", "Searching")) }
        found.isEmpty() -> item {
            Headline(tr("Niets\ngevonden.", "Nothing\nfound."), Modifier.padding(top = 20.dp))
            Copy(
                tr("Probeer een andere zoekopdracht in Nederland, België, Duitsland of het Verenigd Koninkrijk.", "Try another search in the Netherlands, Belgium, Germany or the United Kingdom."),
                Modifier.padding(top = 10.dp), color = palette.muted,
            )
        }
        else -> {
            item { Heading(tr("Resultaten", "Results")) }
            items(found, { it.id }) {
                LaunchedEffect(it.id) { PlaceAnswers.load(it.place.at) }
                PlaceRow(it.place, it.region, onPick)
            }
        }
    }
}

@Composable
private fun Heading(text: String) = Label(text, Modifier.padding(vertical = 10.dp).semantics { heading() }, palette.muted)

/** A place in a list, with its answer and temperature. */
@Composable
private fun PlaceRow(place: Place, region: String?, onPick: (Place) -> Unit) {
    val known = PlaceAnswers[place.at]
    Rule(soft = true)
    Row(
        Modifier.fillMaxWidth().clickable(role = Role.Button) { onPick(place) }.heightIn(min = 71.dp).padding(vertical = 10.dp),
        Arrangement.spacedBy(12.dp),
        Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f), Arrangement.spacedBy(3.dp)) {
            Display(place.name, 20)
            if (region != null) Copy(region, size = 14, color = palette.muted, maxLines = 1)
            if (known == null) Skeleton(120.dp, 12.dp, Modifier.padding(vertical = 4.dp)) else AnswerLine(known.answer)
        }
        known?.temperature?.let { Display(Fmt.temperature(it), 28) }
    }
}
