package nl.openweer.app.ui.main

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import nl.openweer.app.R
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.Route
import nl.openweer.app.ui.days.DaysPanel
import nl.openweer.app.ui.map.MapPanel
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.GlyphButton
import nl.openweer.app.ui.parts.Mark
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.isLargeText

private val barHeight = 56.dp

/** From this width the days sit beside the radar instead of in a drawer. */
private val wide = 840.dp
private val daysWidth = 412.dp

/** The longest answer needs this much for one large line. */
private val roomy = 740.dp

/**
 * Answer, map, timeline, and a drawer with the coming days. In that order,
 * because the answer comes first, the map proves it, the timeline checks it.
 */
@Composable
fun MainScreen(model: MainModel, onRecenter: () -> Unit, open: (Route) -> Unit) {
    val insets = WindowInsets.safeDrawing.asPaddingValues()
    val direction = LocalLayoutDirection.current
    val start = insets.calculateStartPadding(direction)
    val end = insets.calculateEndPadding(direction)
    val top = insets.calculateTopPadding()
    val bottom = insets.calculateBottomPadding()
    BoxWithConstraints(Modifier.fillMaxSize().background(palette.paper)) {
        if (maxWidth >= wide) {
            val height = maxHeight - top - bottom
            val isRoomy = maxWidth - daysWidth - start - end >= roomy
            Row {
                Radar(model, height, isRoomy, 0.dp, onRecenter, {}, open, Modifier.weight(1f).padding(start = start, top = top, bottom = bottom))
                Spacer(Modifier.fillMaxHeight().width(1.dp).background(palette.ink))
                Box(Modifier.width(daysWidth + end)) {
                    // Low enough for the line above the days to continue the top edge of the map.
                    DaysPanel(model, PaddingValues(top = top + 40.dp, end = end, bottom = bottom)) { open(Route.Day(it)) }
                }
            }
        } else {
            // Fully open, its own line lands on the one under the place name.
            val heights = DrawerHeights(peek = 48.dp + bottom, full = maxHeight - top - barHeight + 1.dp)
            val scope = rememberCoroutineScope()
            val drawer = rememberDrawer(heights)
            var isFull by rememberSaveable { mutableStateOf(false) }
            // A screen on top of the days goes first.
            BackHandler(isFull && model.screens.top == null) { isFull = false; scope.launch { drawer.settle(DrawerStop.PEEK) } }
            val covered = (drawer.restingHeight - heights.peek).coerceAtLeast(0.dp)
            // What the drawer covers is not there for a screen reader either.
            val hidden = if (isFull) Modifier.clearAndSetSemantics {} else Modifier
            Radar(
                model, maxHeight - top - heights.peek, false, covered, onRecenter,
                { isFull = true; scope.launch { drawer.settle(DrawerStop.FULL) } },
                open, Modifier.padding(start = start, end = end, top = top, bottom = heights.peek), hidden,
            )
            DaysDrawer(
                drawer, model.answer?.status ?: model.placeName, { isFull = it == DrawerStop.FULL },
                Modifier.align(Alignment.BottomCenter).padding(start = start, end = end),
            ) { DaysPanel(model, PaddingValues(bottom = bottom)) { open(Route.Day(it)) } }
        }
    }
}

@Composable
private fun Radar(
    model: MainModel,
    height: Dp,
    isRoomy: Boolean,
    covered: Dp,
    onRecenter: () -> Unit,
    onShowDays: () -> Unit,
    open: (Route) -> Unit,
    modifier: Modifier,
    below: Modifier = Modifier,
) = Column(modifier) {
    MainBar(model.placeName, open)
    // Large text, or a small window: scroll, instead of squeezing the map away.
    val tight = isLargeText || height < 560.dp || model.failure != null && height < 700.dp
    Column(if (tight) below.verticalScroll(rememberScrollState()) else below) {
        AnswerBlock(model, isRoomy, onShowDays)
        Rule()
        MapPanel(
            model, if (tight) 0.dp else covered, tight, { open(Route.Ask) }, onRecenter,
            if (tight) Modifier.height(320.dp) else Modifier.weight(1f),
        )
        TimelinePanel(model)
    }
}

/** Mark, place, and the three ways out of the radar. */
@Composable
private fun MainBar(place: String, open: (Route) -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = barHeight - 1.dp).padding(start = 20.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        Mark(22.dp)
        Box(
            Modifier.weight(1f).clickable(onClickLabel = tr("Kies een plek", "Choose a place"), role = Role.Button) { open(Route.Search) }
                .heightIn(min = 48.dp).padding(horizontal = 14.dp),
            Alignment.CenterStart,
        ) { Display(place, 20, Modifier.semantics { heading() }) }
        GlyphButton(R.drawable.ic_search, tr("Zoek een plaats", "Search for a place")) { open(Route.Search) }
        GlyphButton(R.drawable.ic_star_filled, tr("Favorieten", "Favorites")) { open(Route.Favorites) }
        GlyphButton(R.drawable.ic_settings, tr("Instellingen", "Settings")) { open(Route.Settings) }
    }
    Rule()
}
