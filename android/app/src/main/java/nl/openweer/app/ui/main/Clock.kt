package nl.openweer.app.ui.main

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** Plays the timeline, six columns a second. */
class Clock(private val scope: CoroutineScope) {
    var playing by mutableStateOf(false)
        private set
    private var job: Job? = null

    fun start(step: () -> Unit) {
        stop()
        playing = true
        job = scope.launch {
            while (true) {
                delay(167)
                step()
            }
        }
    }

    fun stop() {
        playing = false
        job?.cancel()
    }
}
