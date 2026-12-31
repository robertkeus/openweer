package nl.openweer.app.ui.map

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.main.Failure
import nl.openweer.app.ui.main.MainModel
import nl.openweer.app.ui.parts.Dot
import nl.openweer.app.ui.parts.Label
import java.time.Instant
import java.time.ZoneId

/** Hangs from the top left corner of the map: the moment the picture shows, and where it comes from. */
@Composable
fun MapMoment(model: MainModel, modifier: Modifier = Modifier) {
    val failure = model.failure
    val answer = model.answer
    val atNow = !model.live || model.selected == model.nowIndex
    Row(
        modifier.background(palette.paper).heightIn(min = 28.dp).padding(start = 20.dp, end = 10.dp).semantics(mergeDescendants = true) {},
        Arrangement.spacedBy(10.dp),
        Alignment.CenterVertically,
    ) {
        Dot(if (atNow) palette.now else palette.ink, 10.dp)
        Label(
            when {
                failure != null -> failure.moment(Prefs.place.at.zone)
                answer == null -> tr("Radar laden", "Loading radar")
                else -> answer.moment(if (atNow) answer.now else model.frame?.at ?: answer.now)
            },
        )
        if (model.live) model.frame?.let { Label(it.kind.title, color = palette.muted) }
    }
}

private fun Failure.moment(zone: ZoneId): String = when (this) {
    is Failure.Silent ->
        if (since == null) tr("Geen radarbeeld", "No radar image")
        else tr("Geen nieuw radarbeeld sinds %s", "No new radar image since %s", Fmt.timeOrDay(since, Instant.now(), zone))
    Failure.Offline -> tr("Geen internet", "No internet")
    Failure.OutsideRadar -> tr("Buiten bereik", "Out of range")
}
