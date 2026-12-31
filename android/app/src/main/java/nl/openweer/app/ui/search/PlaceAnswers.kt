package nl.openweer.app.ui.search

import androidx.compose.runtime.mutableStateMapOf
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import nl.openweer.app.net.Api
import nl.openweer.app.net.orNull
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Place
import nl.openweer.app.rain.Rain
import nl.openweer.app.rain.RainAnswer
import java.time.Duration
import java.time.Instant
import java.time.ZoneId

/** What a row in a list says about a place, in the time of its own [zone]. Without [rain] the radar has no answer. */
data class PlaceAnswer(val zone: ZoneId, val rain: Rain?, val temperature: Double?, val at: Instant = Instant.now()) {
    val answer get() = rain?.let { RainAnswer.of(it, zone) }
    val isFresh get() = Duration.between(at, Instant.now()) < Duration.ofMinutes(5)
}

/** Rain and temperature for places in lists, kept for five minutes. Snapshot state: rows fill in as answers land. */
object PlaceAnswers {
    private val known = mutableStateMapOf<Coordinate, PlaceAnswer>()

    operator fun get(at: Coordinate): PlaceAnswer? = known[at.rounded]

    /** All known cities in one request. */
    suspend fun loadCities() {
        if (Place.cities.all { this[it.at]?.isFresh == true }) return
        val cities = orNull { Api.shared.cities() }.orEmpty().associateBy { it.name }
        Place.cities.forEach { place ->
            known[place.at.rounded] = PlaceAnswer(place.at.zone, cities[place.name]?.rain, cities[place.name]?.temperature)
        }
    }

    suspend fun load(at: Coordinate) {
        if (this[at]?.isFresh == true) return
        coroutineScope {
            val rain = async { orNull { Api.shared.rain(at) } }
            val weather = async { orNull { Api.shared.weather(at) } }
            known[at.rounded] = PlaceAnswer(at.zone, rain.await(), weather.await()?.temperature)
        }
    }
}
