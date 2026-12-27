package nl.openweer.app.ui.main

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.AnimationVector1D
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.VectorConverter
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.abs
import kotlinx.coroutines.launch
import nl.openweer.app.R
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.map.AskButton
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.Dot
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.Rule

/** Where the drawer can rest. */
enum class DrawerStop { PEEK, HALF, FULL }

data class DrawerHeights(val peek: Dp, val full: Dp) {
    operator fun get(stop: DrawerStop): Dp = when (stop) {
        DrawerStop.PEEK -> peek
        DrawerStop.HALF -> full * 0.58f
        DrawerStop.FULL -> full
    }
}

@Stable
class DrawerState(heights: DrawerHeights) {
    var heights by mutableStateOf(heights)
    var stop by mutableStateOf(DrawerStop.PEEK)
        private set
    val height: Animatable<Dp, AnimationVector1D> = Animatable(heights.peek, Dp.VectorConverter)

    /** Where it is, or where it is going. */
    val restingHeight get() = heights[stop]

    suspend fun settle(at: DrawerStop) {
        stop = at
        height.animateTo(heights[at], spring(stiffness = Spring.StiffnessMediumLow))
    }
}

@Composable
fun rememberDrawer(heights: DrawerHeights): DrawerState {
    val state = remember { DrawerState(heights) }
    LaunchedEffect(heights) {
        state.heights = heights
        state.height.snapTo(state.restingHeight)
    }
    return state
}

/** The panel at the bottom of the radar: square, flush with the edges. Drag or tap its header. */
@Composable
fun DaysDrawer(
    state: DrawerState,
    /** The answer, for when the drawer covers it. */
    status: String,
    onStop: (DrawerStop) -> Unit,
    onAsk: () -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val heights = state.heights
    // Halfway to its first stop the header stops inviting and starts answering.
    val open = state.height.value > (heights.peek + heights[DrawerStop.HALF]) / 2
    fun settle(stop: DrawerStop) {
        onStop(stop)
        scope.launch { state.settle(stop) }
    }
    val drag = rememberDraggableState { delta ->
        scope.launch { state.height.snapTo((state.height.value - with(density) { delta.toDp() }).coerceIn(heights.peek, heights.full)) }
    }
    Column(modifier.fillMaxWidth().height(state.height.value).background(palette.paper).clipToBounds()) {
        Rule()
        Header(
            open, status, onAsk,
            Modifier.draggable(drag, Orientation.Vertical, onDragStopped = { velocity ->
                // Where it would come to rest if it kept rolling for a moment.
                val target = state.height.value - with(density) { (velocity * 0.15f).toDp() }
                settle(DrawerStop.entries.minBy { abs((heights[it] - target).value) })
            }),
            Modifier.clickable(role = Role.Button, onClickLabel = if (open) tr("Terug naar de radar", "Back to the radar") else null) {
                settle(if (state.stop == DrawerStop.PEEK) DrawerStop.FULL else DrawerStop.PEEK)
            },
        )
        if (open) Rule()
        // Closed, nothing of it shows between the header and the edge of the screen.
        val shown = ((state.height.value - heights.peek) / 24.dp).coerceIn(0f, 1f)
        Box((if (state.stop == DrawerStop.PEEK) Modifier.clearAndSetSemantics {} else Modifier).alpha(shown)) { content() }
    }
}

/** Closed there are two doors in it: the days, and a question. Open it is the answer. */
@Composable
private fun Header(open: Boolean, status: String, onAsk: () -> Unit, modifier: Modifier, toggle: Modifier) =
    Box(modifier.fillMaxWidth().height(if (open) 56.dp else 47.dp)) {
        if (open) {
            Row(toggle.fillMaxSize().padding(horizontal = 20.dp), Arrangement.spacedBy(10.dp), Alignment.CenterVertically) {
                Dot(palette.now, 10.dp)
                Display(status, 20, Modifier.weight(1f))
                Glyph(R.drawable.ic_chevron_down, 18.dp)
            }
        } else {
            Spacer(Modifier.align(Alignment.TopCenter).padding(top = 7.dp).size(40.dp, 4.dp).background(palette.faint))
            Row(Modifier.fillMaxSize()) {
                Row(
                    toggle.weight(1f).fillMaxHeight().padding(start = 20.dp, top = 8.dp),
                    Arrangement.spacedBy(8.dp),
                    Alignment.CenterVertically,
                ) {
                    Copy(tr("Komende dagen", "Coming days"), size = 14, medium = true)
                    Glyph(R.drawable.ic_chevron_up, 18.dp)
                }
                AskButton(onAsk, Modifier.fillMaxHeight().padding(top = 8.dp, end = 20.dp))
            }
        }
    }
