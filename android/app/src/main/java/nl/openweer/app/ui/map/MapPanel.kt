package nl.openweer.app.ui.map

import android.animation.ValueAnimator
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.coerceAtMost
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.main.MainModel
import nl.openweer.app.ui.main.PlayerControls
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Dot
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.GlyphButton
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.inkBox

/** Room on the left, so the label right of the pin stays in the picture. */
private val leading = 40.dp
private val buttons = 80.dp

/**
 * The map with everything that floats on it: your pin, the moment, the player, and the credit.
 *
 * @param onAsk null where the drawer already holds the question
 * @param still for a page that scrolls: there a finger on the map moves the page, not the map
 */
@Composable
fun MapPanel(model: MainModel, covered: Dp, still: Boolean, onAsk: (() -> Unit)?, onRecenter: () -> Unit, modifier: Modifier = Modifier) {
    BoxWithConstraints(modifier.fillMaxWidth().background(palette.sea).clipToBounds()) {
        val bottom = (covered + buttons).coerceAtMost(maxHeight * 0.8f)
        val shown = model.failure == null
        val content = with(LocalDensity.current) {
            RadarContent(
                Prefs.place, if (shown) model.frames else emptyList(), if (shown) model.frame else null,
                palette, leading.roundToPx(), bottom.roundToPx(), ValueAnimator.areAnimatorsEnabled(),
            )
        }
        RadarMap(content, model::panTo, Modifier.fillMaxSize())
        if (still) Spacer(Modifier.fillMaxSize().pointerInput(Unit) {})
        Pin(model.placeName, x = (maxWidth + leading) / 2, y = (maxHeight - bottom) / 2)
        MapMoment(model)
        Column(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(bottom = covered), Arrangement.spacedBy(10.dp)) {
            Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp), Arrangement.spacedBy(8.dp)) {
                PlayerControls(model)
                Spacer(Modifier.weight(1f))
                if (onAsk != null) AskButton(onAsk, Modifier.inkBox().padding(horizontal = 14.dp))
                GlyphButton(R.drawable.ic_location_current, tr("Mijn locatie", "My location"), Modifier.inkBox(), onClick = onRecenter)
            }
            Credit()
        }
    }
}

/** "Vraag het": in the drawer on a phone, on the map where there is no drawer. */
@Composable
fun AskButton(onClick: () -> Unit, modifier: Modifier = Modifier) = Row(
    Modifier.clickable(role = Role.Button, onClick = onClick).then(modifier).heightIn(min = 48.dp),
    Arrangement.spacedBy(8.dp),
    Alignment.CenterVertically,
) {
    Glyph(R.drawable.ic_chat, 20.dp)
    Copy(tr("Vraag het", "Ask"), size = 14, medium = true)
}

/**
 * A credit is only a credit when all of it is there, so it does not grow with the
 * text size, and takes two lines on a phone too narrow for one.
 */
@Composable
private fun Credit() {
    val density = LocalDensity.current
    CompositionLocalProvider(LocalDensity provides Density(density.density, density.fontScale.coerceAtMost(1f))) {
        FlowRow(
            Modifier.background(palette.paper).heightIn(min = 22.dp).padding(start = 20.dp, end = 8.dp).semantics(mergeDescendants = true) {},
            verticalArrangement = Arrangement.Center,
        ) {
            Label("© KNMI, DWD, Met Office, ", color = palette.muted, size = 11)
            Label("OpenMapTiles, OpenStreetMap", color = palette.muted, size = 11)
        }
    }
}

/** Your place: a red cell with a paper edge, one step larger than a radar cell. */
@Composable
private fun Pin(name: String, x: Dp, y: Dp) = Row(
    Modifier.offset(x - 10.dp, y - 14.dp).heightIn(min = 28.dp).clearAndSetSemantics {},
    Arrangement.spacedBy(6.dp),
    Alignment.CenterVertically,
) {
    Box(Modifier.background(palette.paper).padding(2.dp)) { Dot(palette.now, 16.dp) }
    Box(Modifier.background(palette.ink).heightIn(min = 28.dp).padding(horizontal = 9.dp), Alignment.Center) {
        Copy(name, size = 14, medium = true, color = palette.onInk, maxLines = 1)
    }
}
