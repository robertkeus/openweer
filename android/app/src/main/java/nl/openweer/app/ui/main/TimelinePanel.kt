package nl.openweer.app.ui.main

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.TextAutoSize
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
import androidx.compose.ui.unit.sp
import nl.openweer.app.R
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.ChoiceMenu
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.GlyphButton
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.Skeleton
import nl.openweer.app.ui.parts.labelStyle
import nl.openweer.app.weather.Timeline

/** Play, the clock, how far ahead, and the chart. */
@Composable
fun TimelinePanel(model: MainModel) {
    val live = model.live
    Column(Modifier.fillMaxWidth().background(palette.paper)) {
        Rule()
        Row(Modifier.padding(horizontal = 20.dp).padding(top = 16.dp, bottom = 14.dp), Arrangement.spacedBy(14.dp)) {
            GlyphButton(
                if (model.clock.playing) R.drawable.ic_pause_filled else R.drawable.ic_play_filled_alt,
                if (model.clock.playing) tr("Pauze", "Pause") else tr("Afspelen", "Play"),
                Modifier.background(if (live) palette.ink else palette.rain[0]),
                color = if (live) palette.onInk else palette.muted,
                enabled = live,
                onClick = model::togglePlay,
            )
            Column(Modifier.weight(1f).semantics(mergeDescendants = true) {}) {
                val clock = clockText(model)
                if (clock == null) Skeleton(68.dp, 24.dp, Modifier.padding(bottom = 4.dp))
                else Display(clock, 28, color = if (live) palette.ink else palette.muted)
                BasicText(
                    kindText(model), style = labelStyle().copy(color = palette.muted), maxLines = 1,
                    softWrap = false,
                    autoSize = TextAutoSize.StepBased(minFontSize = 6.sp, maxFontSize = 12.sp, stepSize = 0.5.sp),
                )
            }
            HorizonButton(live) { model.clock.stop() }
        }
        Box(Modifier.padding(horizontal = 20.dp).padding(bottom = 12.dp)) {
            val columns = if (live) TimelineColumn.of(model.frames, model.rain?.samples.orEmpty()) else emptyList()
            TimelineChart(columns, model.nowIndex, model.selected) {
                model.clock.stop()
                model.select(it)
            }
        }
    }
}

/** null while loading. */
private fun clockText(model: MainModel): String? {
    val failure = model.failure
    return when {
        model.live -> model.frame?.let { Fmt.time(it.at) }.orEmpty()
        failure is Failure.Silent && failure.since != null -> Fmt.time(failure.since)
        failure != null -> "--:--"
        else -> null
    }
}

private fun kindText(model: MainModel): String {
    val failure = model.failure
    return when {
        model.live -> model.frame?.kind?.title.orEmpty()
        failure is Failure.Silent && failure.since != null -> tr("Laatste beeld", "Last image")
        failure != null -> tr("Geen beeld", "No image")
        else -> tr("Radar laden", "Loading radar")
    }
}

/** "2 uur vooruit" is the radar; more adds the hourly model. */
@Composable
private fun HorizonButton(enabled: Boolean, onChange: () -> Unit) {
    var open by remember { mutableStateOf(false) }
    fun name(hours: Int) = tr("%d uur vooruit", "%d hours ahead", hours)
    val label = tr("Uren vooruit", "Hours ahead")
    Box {
        Row(
            Modifier.background(palette.paper).border(1.dp, if (enabled) palette.ink else palette.rain[0])
                .clickable(enabled, role = Role.DropdownList) { open = true }
                .semantics { contentDescription = label; stateDescription = name(Prefs.hoursAhead) }
                .heightIn(min = 48.dp).padding(horizontal = 12.dp),
            Arrangement.spacedBy(6.dp),
            Alignment.CenterVertically,
        ) {
            val color = if (enabled) palette.ink else palette.muted
            Copy(name(Prefs.hoursAhead), size = 14, medium = true, color = color)
            Glyph(R.drawable.ic_chevron_down, 16.dp, color = color)
        }
        ChoiceMenu(open, { open = false }, Timeline.horizons, Prefs.hoursAhead, ::name) {
            Prefs.hoursAhead = it
            onChange()
        }
    }
}
