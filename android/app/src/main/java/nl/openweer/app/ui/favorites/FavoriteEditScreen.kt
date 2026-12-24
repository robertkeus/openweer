package nl.openweer.app.ui.favorites

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.favorites.Favorite
import nl.openweer.app.favorites.QuietHours
import nl.openweer.app.favorites.Threshold
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.ChoiceMenu
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Dot
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.Page
import nl.openweer.app.ui.parts.Question
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.SegmentRow
import nl.openweer.app.ui.parts.SubScreen
import nl.openweer.app.ui.parts.SwitchRow
import nl.openweer.app.ui.parts.ValueRow
import nl.openweer.app.ui.parts.displayStyle

/** Edit a favourite's name and when it warns you. Its place is fixed: to move it, delete it and add the new one. */
@Composable
fun FavoriteEditScreen(favorite: Favorite, onSave: (Favorite) -> Unit, onDelete: () -> Unit, onBack: () -> Unit) {
    var draft by remember { mutableStateOf(favorite) }
    val name = rememberTextFieldState(favorite.place.name)
    var deleting by remember { mutableStateOf(false) }
    SubScreen(
        tr("Bewerken", "Edit"), onBack, R.drawable.ic_close, tr("Annuleer", "Cancel"),
        action = tr("Bewaar", "Save"), actionEnabled = name.text.isNotBlank(),
        onAction = { onSave(draft.copy(place = draft.place.copy(name = name.text.trim().toString()))) },
    ) {
        Page(spacing = 40) {
            NameField(name)
            Section(tr("Wanneer waarschuwen", "When to warn")) {
                SegmentRow(Favorite.leadTimes, draft.leadMinutes, { draft = draft.copy(leadMinutes = it) }) { minutes, color ->
                    Copy(tr("%d min", "%d min", minutes), size = 14, medium = true, color = color)
                }
            }
            Section(tr("Drempel", "Threshold")) {
                SegmentRow(Threshold.entries, draft.threshold, { draft = draft.copy(threshold = it) }, minHeight = 64.dp) { threshold, color ->
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        // The rain class this threshold starts at, drawn as that many cells.
                        Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) { for (i in 1..threshold.cells) Dot(palette.rain[i], 8.dp) }
                        Copy(threshold.title, size = 14, medium = true, color = color)
                    }
                }
            }
            Quiet(draft.quiet) { draft = draft.copy(quiet = it) }
        }
        Row(
            Modifier.fillMaxWidth().clickable(role = Role.Button) { deleting = true }.heightIn(min = 56.dp).padding(horizontal = 20.dp),
            Arrangement.spacedBy(10.dp),
            Alignment.CenterVertically,
        ) {
            Glyph(R.drawable.ic_trash_can, 20.dp)
            Copy(tr("Verwijder favoriet", "Delete favorite"), medium = true)
        }
    }
    if (deleting) {
        Question(
            tr("%s verwijderen?", "Delete %s?", favorite.place.name), null, tr("Verwijder favoriet", "Delete favorite"), onDelete, R.drawable.ic_trash_can,
        ) { deleting = false }
    }
}

@Composable
private fun NameField(name: TextFieldState) = Column(Modifier.padding(top = 24.dp)) {
    val label = tr("Naam", "Name")
    Label(label, Modifier.clearAndSetSemantics {})
    BasicTextField(
        name, Modifier.fillMaxWidth().padding(vertical = 6.dp).semantics { contentDescription = label },
        textStyle = displayStyle(46).copy(color = palette.ink), lineLimits = TextFieldLineLimits.SingleLine, cursorBrush = SolidColor(palette.ink),
        keyboardOptions = KeyboardOptions(KeyboardCapitalization.Words, autoCorrectEnabled = false, imeAction = ImeAction.Done),
    )
    Rule()
}

@Composable
private fun Section(title: String, content: @Composable () -> Unit) = Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
    Label(title, Modifier.semantics { heading() })
    content()
}

@Composable
private fun Quiet(quiet: QuietHours?, onChange: (QuietHours?) -> Unit) = Column {
    Label(tr("Stille uren", "Quiet hours"), Modifier.padding(bottom = 12.dp).semantics { heading() })
    Rule(soft = true)
    SwitchRow(tr("Niet storen", "Do not disturb"), quiet != null) { onChange(if (it) QuietHours() else null) }
    if (quiet != null) {
        Rule(soft = true)
        HourRow(tr("Van", "From"), quiet.start) { onChange(quiet.copy(start = it)) }
        Rule(soft = true)
        HourRow(tr("Tot", "To"), quiet.end) { onChange(quiet.copy(end = it)) }
    }
    Rule(soft = true)
}

@Composable
private fun HourRow(title: String, hour: Int, onSelect: (Int) -> Unit) {
    var open by remember { mutableStateOf(false) }
    fun clock(hour: Int) = "%02d:00".format(hour)
    Box {
        ValueRow(title, Modifier.clickable(role = Role.DropdownList) { open = true }, value = clock(hour))
        ChoiceMenu(open, { open = false }, (0..23).toList(), hour, ::clock, onSelect)
    }
}
