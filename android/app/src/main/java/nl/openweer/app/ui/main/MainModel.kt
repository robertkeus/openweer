package nl.openweer.app.ui.main

import android.app.Application
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import java.io.IOException
import java.time.Duration
import java.time.Instant
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import nl.openweer.app.background.Refresh
import nl.openweer.app.net.Api
import nl.openweer.app.net.HttpError
import nl.openweer.app.net.OutsideRadar
import nl.openweer.app.net.orNull
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Locator
import nl.openweer.app.place.Place
import nl.openweer.app.rain.Rain
import nl.openweer.app.rain.RainAnswer
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.tr
import nl.openweer.app.ui.Screens
import nl.openweer.app.weather.CurrentWeather
import nl.openweer.app.weather.DailyForecast
import nl.openweer.app.weather.Frame
import nl.openweer.app.weather.HourlySlot
import nl.openweer.app.weather.Timeline
import nl.openweer.app.widget.Widgets

/** Why there is no answer to show. */
sealed interface Failure {
    /** The server works, but there is no current radar image. */
    data class Silent(val since: Instant?) : Failure
    data object Offline : Failure
    data object OutsideRadar : Failure
}

/** Loads the weather for the place on screen and moves the timeline. */
class MainModel(app: Application) : AndroidViewModel(app) {
    private val api = Api.shared
    private val locator = Locator(app)

    var failure by mutableStateOf<Failure?>(null)
        private set
    var rain by mutableStateOf<Rain?>(null)
        private set
    var weather by mutableStateOf<CurrentWeather?>(null)
        private set
    var days by mutableStateOf<List<DailyForecast>?>(null)
        private set
    var daysFailed by mutableStateOf(false)
        private set
    var hours by mutableStateOf<List<HourlySlot>?>(null)
        private set
    var hoursFailed by mutableStateOf(false)
        private set

    private var allFrames by mutableStateOf<List<Frame>>(emptyList())

    /** The frame under the cursor; null follows now. */
    private var cursorId by mutableStateOf<String?>(null)
    private var now by mutableStateOf(Instant.now())

    val answer by derivedStateOf { rain?.let { RainAnswer.of(it, Prefs.place.at.zone, now) } }

    /** The frames on the timeline, for as far ahead as was chosen. */
    val frames by derivedStateOf { Timeline.playable(allFrames, Prefs.hoursAhead) }
    val nowIndex by derivedStateOf { Timeline.nowIndex(frames, now) }
    val selected by derivedStateOf { frames.indexOfFirst { it.id == cursorId }.takeIf { it >= 0 } ?: nowIndex }
    val frame: Frame? get() = frames.getOrNull(selected)
    val live get() = failure == null && rain != null && frames.isNotEmpty()

    val clock = Clock(viewModelScope)
    val screens = Screens()

    private var load: Job? = null
    private var pan: Job? = null
    private var loadedAt = Instant.EPOCH
    private var hoursAt = Instant.EPOCH

    // Timeline

    fun select(index: Int) {
        val i = index.coerceIn(0, (frames.size - 1).coerceAtLeast(0))
        cursorId = if (i == nowIndex) null else frames.getOrNull(i)?.id
    }

    fun togglePlay() = if (clock.playing) clock.stop() else clock.start { select((selected + 1) % frames.size.coerceAtLeast(1)) }

    // Place

    /** What the place on screen is called. */
    val placeName get() = if (naming) tr("Locatie zoeken", "Finding place") else Prefs.place.name
    private var naming by mutableStateOf(false)
    private var chosen = false

    fun goTo(place: Place) {
        pan?.cancel()
        naming = false
        chosen = true
        clock.stop()
        cursorId = null
        screens.backToRadar()
        show(place)
    }

    /** The map came to rest somewhere else: that is now the place. */
    fun panTo(at: Coordinate) {
        pan?.cancel()
        chosen = true
        pan = viewModelScope.launch {
            delay(350) // one long gesture is one request
            show(Place(at.rounded.run { "$lat, $lon" }, at))
            naming = true
            locator.nameOf(at)?.let { Prefs.place = Place(it, at) }
            naming = false
        }
    }

    /** Back to where the phone is, or [onUnknown] when it cannot tell or is outside the radar. */
    fun recenter(onUnknown: () -> Unit) {
        viewModelScope.launch { locator.here()?.let(::goTo) ?: onUnknown() }
    }

    /** At the start: move to where the phone is, but only when that is already allowed. */
    fun start() {
        if (chosen) return
        viewModelScope.launch {
            val here = locator.here() ?: return@launch
            // Someone may have picked a place, or opened a rain alert, in the meantime.
            if (!chosen && !here.at.isNear(Prefs.place.at, degrees = 0.01)) goTo(here)
        }
    }

    private fun show(place: Place) {
        Prefs.place = place
        // An answer must never be about somewhere else.
        rain = null
        weather = null
        days = null
        hours = null
        reload()
    }

    // Loading

    /** Called every minute while the app is in view. Radar comes every five; after a failure we try each minute. */
    fun tick() {
        now = Instant.now()
        val due = failure != null || Duration.between(loadedAt, now) >= Duration.ofMinutes(5)
        if (due && !clock.playing) reload()
    }

    /** Back from the background: never return to an old cursor. */
    fun resume() {
        cursorId = null
        tick()
        viewModelScope.launch(Dispatchers.Default) { Refresh.run(getApplication()) }
    }

    /** Leaving the app: the widgets take over, for the place that was on screen. */
    fun pause() {
        clock.stop()
        viewModelScope.launch(Dispatchers.Default) { Widgets.refresh(getApplication()) }
    }

    /** Every call shows its own part as soon as it lands, so the answer does not wait for the slowest one. */
    fun reload() {
        load?.cancel()
        load = viewModelScope.launch {
            val at = Prefs.place.at
            launch { orNull { api.weather(at) }?.let { weather = it } }
            launch {
                val forecast = orNull { api.forecast(at) }
                if (forecast != null) days = forecast
                daysFailed = forecast == null
            }
            val frames = launch { orNull { api.frames() }?.let { allFrames = it } }
            loadRain(at, frames)
        }
    }

    private suspend fun loadRain(at: Coordinate, frames: Job) {
        try {
            val fresh = api.rain(at)
            frames.join()
            now = Instant.now()
            loadedAt = now
            val since = Timeline.staleSince(allFrames, now)
            val answers = since == null && allFrames.isNotEmpty() && RainAnswer.of(fresh, at.zone, now) != null
            rain = fresh.takeIf { answers }
            failure = if (answers) null else Failure.Silent(since)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            // Keep an answer that still holds; say so only when there is none.
            now = Instant.now()
            if (rain?.ahead(now).orEmpty().size > 6) return
            rain = null
            val since = Timeline.staleSince(allFrames, now)
            failure = when (e) {
                is OutsideRadar -> Failure.OutsideRadar
                is HttpError -> Failure.Silent(since)
                is IOException -> Failure.Offline
                else -> Failure.Silent(since)
            }
        }
    }

    /** The hours of all days, for one day at a time. Kept for ten minutes. */
    fun loadHours() {
        if (hours != null && Duration.between(hoursAt, Instant.now()) < Duration.ofMinutes(10)) return
        hoursFailed = false
        viewModelScope.launch {
            val at = Prefs.place.at
            val loaded = orNull { api.hours(at) }
            if (at != Prefs.place.at) return@launch
            hours = loaded ?: hours
            hoursFailed = hours == null
            hoursAt = Instant.now()
        }
    }
}
