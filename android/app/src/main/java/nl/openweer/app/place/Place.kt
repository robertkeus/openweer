package nl.openweer.app.place

import kotlinx.serialization.Serializable
import kotlin.math.abs
import kotlin.math.roundToInt

@Serializable
data class Coordinate(val lat: Double, val lon: Double) {
    /**
     * Two decimals, about a kilometre. That is as sharp as the radar, and the
     * sharpest position that ever leaves the phone.
     */
    val rounded get() = Coordinate((lat * 100).roundToInt() / 100.0, (lon * 100).roundToInt() / 100.0)

    /** The Netherlands and Belgium: where the server has radar tiles. */
    val isCovered get() = lat in 49.4..53.7 && lon in 2.4..7.4

    /**
     * The middle of the Netherlands, or of Belgium for a place there. By rough
     * lines: right on the border either country will do.
     */
    val countryCentre: Coordinate
        get() {
            val inBelgium = lat < 50.75 || lon < 3.3 || (lat < 51.2 && lon < 5.6)
            return if (inBelgium) Coordinate(50.6, 4.25) else Coordinate(52.1, 5.0)
        }

    fun isNear(other: Coordinate, degrees: Double = 0.001) =
        abs(lat - other.lat) < degrees && abs(lon - other.lon) < degrees
}

@Serializable
data class Place(val name: String, val at: Coordinate) {
    companion object {
        private fun of(name: String, lat: Double, lon: Double) = Place(name, Coordinate(lat, lon))

        /** Where the app starts without a location. */
        val amsterdam = of("Amsterdam", 52.3676, 4.9041)

        /** The cities whose rain comes in one request; see [nl.openweer.app.net.Api.cities]. */
        val cities = listOf(
            amsterdam,
            of("Rotterdam", 51.9244, 4.4777),
            of("Den Haag", 52.0705, 4.3007),
            of("Utrecht", 52.0907, 5.1214),
            of("Eindhoven", 51.4416, 5.4697),
            of("Groningen", 53.2194, 6.5665),
            of("Maastricht", 50.8514, 5.6910),
            of("Arnhem", 51.9851, 5.8987),
            of("Tilburg", 51.5719, 5.0672),
            of("Leeuwarden", 53.2012, 5.7999),
            of("Middelburg", 51.4988, 3.6109),
            of("Enschede", 52.2215, 6.8937),
        )
    }
}
