package nl.openweer.app.ui.main

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.ChoiceMenu
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.GlyphButton
import nl.openweer.app.weather.Timeline

/** Play, and how many hours to play: one control in two cells, on the map it plays. */
@Composable
fun PlayerControls(model: MainModel) {
    val live = model.live
    Row(Modifier.background(palette.paper).border(1.dp, if (live) palette.ink else palette.rain[0]), verticalAlignment = Alignment.CenterVertically) {
        GlyphButton(
            if (model.clock.playing) R.drawable.ic_pause_filled else R.drawable.ic_play_filled_alt,
            if (model.clock.playing) tr("Pauze", "Pause") else tr("Afspelen", "Play"),
            Modifier.background(if (live) palette.ink else palette.rain[0]),
            color = if (live) palette.onInk else palette.muted,
            enabled = live,
            onClick = model::togglePlay,
        )
        Hours(live) { model.clock.stop() }
    }
}

/** "2 uur" is the radar; more adds the hourly model. */
@Composable
private fun Hours(enabled: Boolean, onChange: () -> Unit) {
    var open by remember { mutableStateOf(false) }
    fun name(hours: Int) = tr("%d uur vooruit", "%d hours ahead", hours)
    val label = tr("Uren vooruit", "Hours ahead")
    Box {
        Row(
            Modifier.clickable(enabled, role = Role.DropdownList) { open = true }
                .semantics(mergeDescendants = true) { contentDescription = label; stateDescription = name(Prefs.hoursAhead) }
                .heightIn(min = 48.dp).padding(start = 14.dp, end = 12.dp),
            Arrangement.spacedBy(6.dp),
            Alignment.CenterVertically,
        ) {
            val color = if (enabled) palette.ink else palette.muted
            Copy(tr("%d uur", "%d hours", Prefs.hoursAhead), size = 14, medium = true, color = color)
            Glyph(R.drawable.ic_chevron_down, 16.dp, color = color)
        }
        ChoiceMenu(open, { open = false }, Timeline.horizons, Prefs.hoursAhead, ::name) {
            Prefs.hoursAhead = it
            onChange()
        }
    }
}
