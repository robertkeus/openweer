package nl.openweer.app.ui

import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.MutableTransitionState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.clearAndSetSemantics
import kotlinx.coroutines.CancellationException

/** The screens on top of the radar, like sheets of paper on a pile. Each keeps its place while another covers it. */
@Stable
class Screens {
    class Entry(val route: Route) {
        val visible = MutableTransitionState(false).apply { targetState = true }
    }

    val entries = mutableStateListOf<Entry>()
    val top get() = entries.lastOrNull { it.visible.targetState }

    fun open(route: Route) {
        // A second tap on the same button is not a second screen.
        if (top?.route != route) entries += Entry(route)
    }

    fun back() {
        top?.visible?.targetState = false
    }

    fun backToRadar() = entries.forEach { it.visible.targetState = false }
}

@Composable
fun ScreenStack(screens: Screens, content: @Composable (Route) -> Unit) {
    var pull by remember { mutableFloatStateOf(0f) }
    // The top sheet follows the finger, so you see where "back" leads before you let go.
    PredictiveBackHandler(screens.top != null) { gesture ->
        try {
            gesture.collect { pull = it.progress }
            screens.back()
        } catch (_: CancellationException) {
            pull = 0f
        }
    }
    LaunchedEffect(screens.top) { pull = 0f }
    val top = screens.top
    screens.entries.forEach { entry ->
        key(entry) {
            AnimatedVisibility(
                entry.visible,
                enter = slideInHorizontally { it / 6 } + fadeIn(),
                exit = slideOutHorizontally { it / 6 } + fadeOut(),
            ) {
                Box(
                    Modifier.fillMaxSize()
                        .graphicsLayer { translationX = if (entry === top) pull * size.width * 0.15f else 0f }
                        .pointerInput(Unit) {} // nothing underneath can be touched
                        .then(if (entry === top) Modifier else Modifier.clearAndSetSemantics {}),
                ) { content(entry.route) }
            }
            val gone = entry.visible.isIdle && !entry.visible.currentState
            LaunchedEffect(gone) { if (gone) screens.entries -= entry }
        }
    }
}
