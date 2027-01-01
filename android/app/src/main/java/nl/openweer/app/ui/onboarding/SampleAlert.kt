package nl.openweer.app.ui.onboarding

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.text.appName
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.RainColumns

private val shower = listOf(0, 0, 0, 0, 0, 1, 3, 4, 5, 4, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)

/** What you are asked to allow, before Android asks. The rounding is Android's own. */
@Composable
fun SampleAlert() = Column {
    Spacer(Modifier.weight(0.42f))
    Alert()
    Spacer(Modifier.weight(0.58f))
}

@Composable
private fun Alert() = Row(
    Modifier.padding(horizontal = 20.dp).fillMaxWidth()
        .background(palette.surface, RoundedCornerShape(28.dp)).padding(16.dp),
    Arrangement.spacedBy(12.dp),
) {
    Box(Modifier.size(24.dp).background(palette.ink, CircleShape), Alignment.Center) { Glyph(R.drawable.ic_mark, 12.dp, color = palette.onInk) }
    Column(Modifier.weight(1f)) {
        Copy("${appName()}  •  " + tr("nu", "now"), size = 13, color = palette.muted)
        Copy(tr("Regen in aantocht", "Rain on the way"), Modifier.padding(top = 6.dp), size = 14, medium = true)
        Copy(tr("Bij Amsterdam start over 25 min zware regen.", "At Amsterdam, heavy rain starts in 25 min."), size = 14)
        RainColumns(shower, Modifier.padding(top = 20.dp).fillMaxWidth().height(100.dp))
        Row(Modifier.fillMaxWidth().padding(top = 10.dp), Arrangement.SpaceBetween) {
            Label("14:20", color = palette.muted)
            Label("16:20", color = palette.muted)
        }
    }
}
