package nl.openweer.app.ui.main

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import nl.openweer.app.settings.Prefs
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.Rule

/** The chart under the map. Its player floats on the map: see [PlayerControls]. */
@Composable
fun TimelinePanel(model: MainModel) = Column(Modifier.fillMaxWidth().background(palette.paper)) {
    Rule()
    Box(Modifier.padding(horizontal = 20.dp).padding(top = 12.dp, bottom = 7.dp)) {
        val columns = if (model.live) TimelineColumn.of(model.frames, model.rain?.samples.orEmpty()) else emptyList()
        TimelineChart(columns, model.nowIndex, model.selected, Prefs.place.at.zone) {
            model.clock.stop()
            model.select(it)
        }
    }
}
