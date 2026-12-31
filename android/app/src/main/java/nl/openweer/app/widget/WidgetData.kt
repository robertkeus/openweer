package nl.openweer.app.widget

import android.content.Context
import android.graphics.RectF
import java.io.File
import java.io.IOException
import java.time.Instant
import kotlin.math.PI
import kotlin.math.asinh
import kotlin.math.floor
import kotlin.math.tan
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import nl.openweer.app.draw.Projection
import nl.openweer.app.draw.RainCell
import nl.openweer.app.net.Api
import nl.openweer.app.net.AppJson
import nl.openweer.app.net.Moment
import nl.openweer.app.net.orNull
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Place
import nl.openweer.app.rain.RadarCells
import nl.openweer.app.rain.Rain
import nl.openweer.app.rain.RainAnswer
import nl.openweer.app.settings.Prefs
import nl.openweer.app.weather.CurrentWeather
import nl.openweer.app.weather.DailyForecast
import nl.openweer.app.weather.FrameKind
import nl.openweer.app.weather.Timeline

/** One radar tile as rain classes; see [RadarCells]. */
@Serializable
class RadarTile(val z: Int, val x: Int, val y: Int, val levels: ByteArray) {
    /** The wet cells, placed on the outline map with the same gap as in the app. */
    val cells: List<RainCell>
        get() {
            val side = 1.0 / RadarCells.PER_SIDE
            return levels.indices.filter { levels[it] > 0 }.map { i ->
                val area: RectF = Projection.cell(z, x + i % RadarCells.PER_SIDE * side, y + i / RadarCells.PER_SIDE * side, side * 15 / 16)
                RainCell(area, levels[i].toInt())
            }
        }
}

/** Everything the widgets show. Kept in a file, so they can be redrawn without network. */
@Serializable
data class WidgetData(
    val place: Place,
    val rain: Rain? = null,
    val weather: CurrentWeather? = null,
    val days: List<DailyForecast>? = null,
    val radarAt: Moment? = null,
    val tiles: List<RadarTile> = emptyList(),
) {
    val answer get() = rain?.let { RainAnswer.of(it, place.at.zone) }

    companion object {
        private const val ZOOM = 7

        /**
         * North-west and south-east corner of what the map widgets show for [at]:
         * they are drawn around the place, or around the middle of its country.
         */
        fun corners(at: Coordinate): Pair<Coordinate, Coordinate> {
            val centre = at.countryCentre
            return Coordinate(maxOf(at.lat, centre.lat) + 1.6, minOf(at.lon, centre.lon) - 2.6) to
                Coordinate(minOf(at.lat, centre.lat) - 1.6, maxOf(at.lon, centre.lon) + 2.6)
        }

        private fun file(context: Context) = File(context.filesDir, "widgets.json")

        /** What was loaded last, if it is about the place the app shows now. */
        fun saved(context: Context): WidgetData {
            val known = try {
                file(context).takeIf { it.exists() }?.let { AppJson.decodeFromString<WidgetData>(it.readText()) }
            } catch (_: IOException) {
                null
            } catch (_: SerializationException) {
                null // from another version of the app
            }
            return known?.takeIf { it.place.at == Prefs.place.at }?.copy(place = Prefs.place) ?: WidgetData(Prefs.place)
        }

        /** Loads only what the placed widgets need. What fails keeps its last value. */
        suspend fun load(context: Context, faces: Set<Face>): WidgetData = coroutineScope {
            val old = saved(context)
            val at = old.place.at
            val rain = async { orNull { Api.shared.rain(at) } }
            val weather = async { if (Face.NOW in faces) orNull { Api.shared.weather(at) } else null }
            val days = async { if (Face.DAYS in faces) orNull { Api.shared.forecast(at) } else null }
            val radar = async { if (Face.MAP in faces) orNull { radar(at) } else null }
            val map = radar.await()
            WidgetData(
                old.place, rain.await() ?: old.rain, weather.await() ?: old.weather, days.await() ?: old.days,
                map?.first ?: old.radarAt, map?.second ?: old.tiles,
            ).also { orNull { file(context).writeText(AppJson.encodeToString(it)) } } // a full disk must not stop the widget
        }

        /** The newest radar image around [at]: its time and its wet tiles. */
        private suspend fun radar(at: Coordinate): Pair<Instant, List<RadarTile>>? = coroutineScope {
            val frames = Api.shared.frames()
            val newest = frames.filter { it.kind == FrameKind.OBSERVED }.maxByOrNull { it.at }
            if (newest == null || Timeline.staleSince(frames) != null) return@coroutineScope null
            val (northWest, southEast) = corners(at)
            val (left, top) = tile(northWest)
            val (right, bottom) = tile(southEast)
            val tiles = (left..right).flatMap { x -> (top..bottom).map { y -> x to y } }.map { (x, y) ->
                async { Api.shared.tile(newest.id, ZOOM, x, y)?.let(RadarCells::levels)?.let { RadarTile(ZOOM, x, y, it) } }
            }
            newest.at to tiles.awaitAll().filterNotNull()
        }

        private fun tile(at: Coordinate): Pair<Int, Int> {
            val count = 1 shl ZOOM
            val x = (at.lon + 180) / 360 * count
            val y = (1 - asinh(tan(Math.toRadians(at.lat))) / PI) / 2 * count
            return floor(x).toInt() to floor(y).toInt()
        }
    }
}
