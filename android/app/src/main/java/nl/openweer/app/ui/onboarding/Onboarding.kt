package nl.openweer.app.ui.onboarding

import android.graphics.PointF
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.draw.MapWindow
import nl.openweer.app.draw.OutlineMap
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.ClosingIn
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Headline
import nl.openweer.app.ui.parts.Mark
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.WideButton
import nl.openweer.app.ui.parts.isLargeText
import nl.openweer.app.ui.parts.native

/** Three pages: what this is, where you are, when to warn you. The last two ask before Android does. */
@Composable
fun Onboarding(askLocation: (then: () -> Unit) -> Unit, askAlerts: (then: () -> Unit) -> Unit, onDone: () -> Unit) {
    var page by rememberSaveable { mutableIntStateOf(0) }
    BackHandler(page > 0) { page-- }
    AnimatedContent(
        page,
        Modifier.fillMaxSize().background(palette.paper).windowInsetsPadding(WindowInsets.safeDrawing),
        transitionSpec = {
            val side = if (targetState > initialState) 1 else -1
            slideInHorizontally { side * it / 4 } + fadeIn() togetherWith slideOutHorizontally { -side * it / 4 } + fadeOut()
        },
    ) { shown ->
        when (shown) {
            0 -> Page(tr("Het weer\nbij jou.", "The weather\nnear you."), tr("Helder en open. Met open data van KNMI, DWD en het Met Office.", "Clear and open. With open data from KNMI, DWD and the Met Office."), 48, { Country() }) {
                WideButton(tr("Aan de slag", "Get started"), R.drawable.ic_arrow_right) { page = 1 }
            }
            1 -> Page(tr("Locatie\ndelen.", "Share your\nlocation."), tr("Zo zie je meteen de regen voor jouw plek. Een locatie bij benadering is genoeg.", "So you see the rain for your place right away. An approximate location is enough."), 72, { ClosingIn() }) {
                WideButton(tr("Locatie toestaan", "Allow location"), R.drawable.ic_arrow_right) { askLocation { page = 2 } }
                WideButton(tr("Overslaan", "Skip"), solid = false) { page = 2 }
            }
            else -> Page(tr("Regen-\nmeldingen.", "Rain\nalerts."), tr("We waarschuwen je tot 30 minuten voordat het bij jou gaat regenen. Je toestel kijkt zelf, dus je favorieten blijven bij jou.", "We warn you up to 30 minutes before rain reaches you. Your phone checks by itself, so your favorites stay with you."), 72, { SampleAlert() }) {
                WideButton(tr("Meldingen aanzetten", "Turn on notifications"), R.drawable.ic_arrow_right) { askAlerts(onDone) }
                WideButton(tr("Niet nu", "Not now"), solid = false, onClick = onDone)
            }
        }
    }
}

/** A picture that gives way to the words: headline, one sentence, one or two buttons. */
@Composable
private fun Page(title: String, text: String, textHeight: Int, art: @Composable () -> Unit, actions: @Composable ColumnScope.() -> Unit) {
    val largeText = isLargeText
    Column(Modifier.fillMaxSize()) {
        if (!largeText) Box(Modifier.weight(1f).fillMaxWidth().clipToBounds().clearAndSetSemantics {}) { art() }
        Column(
            (if (largeText) Modifier.weight(1f).verticalScroll(rememberScrollState()) else Modifier).padding(horizontal = 20.dp),
            Arrangement.spacedBy(10.dp),
        ) {
            Headline(title, size = 54)
            Copy(text, Modifier.widthIn(max = 350.dp).heightIn(min = textHeight.dp), color = palette.muted)
        }
        Column(Modifier.widthIn(max = 480.dp).padding(horizontal = 20.dp).padding(top = 32.dp, bottom = 12.dp), Arrangement.spacedBy(8.dp), content = actions)
    }
}

/** The country with a shower over the coast. An illustration, not weather. */
@Composable
private fun Country() = Column {
    val context = LocalContext.current
    val map = remember { OutlineMap.load(context) }
    val colors = palette
    Rule()
    Canvas(Modifier.weight(1f).fillMaxWidth().clipToBounds()) {
        // On a tablet, large enough that the outlines still reach every edge.
        val scale = maxOf(2.05f * density, size.width / 470, size.height / 440)
        map.draw(native, size.width, size.height, MapWindow(PointF(235.4f, 220.4f), scale), map.sampleShower, colors)
    }
    Rule()
    Mark(36.dp, Modifier.padding(start = 20.dp, top = 25.dp, bottom = 16.dp))
}
