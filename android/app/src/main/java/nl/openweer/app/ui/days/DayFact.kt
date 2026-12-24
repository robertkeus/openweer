package nl.openweer.app.ui.days

import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.weather.DailyForecast
import nl.openweer.app.weather.HourlySlot
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

/** Something worth knowing about a day besides rain and temperature. */
data class DayFact(val name: String, val value: String, val note: String?) {
    companion object {
        /** A fact without data is left out. */
        fun of(day: DailyForecast, slots: List<HourlySlot>): List<DayFact> =
            listOfNotNull(wind(day, slots), humidity(slots), uv(slots), sun(day))

        private fun wind(day: DailyForecast, slots: List<HourlySlot>): DayFact? {
            val peak = slots.mapNotNull { it.windSpeed }.maxOrNull() ?: day.windMax ?: return null
            val from = (meanDirection(slots.mapNotNull { it.windDirection }) ?: day.windDirection)?.let(Fmt::compass)
            val gusts = slots.mapNotNull { it.windGusts }.maxOrNull()?.takeIf { it > 0 }
                ?.let { tr("stoten %d", "gusts %d", it.roundToInt()) }
            val note = listOfNotNull(from, gusts).joinToString(", ").ifEmpty { null }
            return DayFact(tr("Wind", "Wind"), tr("%d km/u", "%d km/h", peak.roundToInt()), note)
        }

        private fun humidity(slots: List<HourlySlot>): DayFact? {
            val values = slots.mapNotNull { it.humidity }.ifEmpty { return null }
            val range = tr("%s tot %s", "%s to %s", Fmt.percent(values.min()), Fmt.percent(values.max()))
            return DayFact(tr("Vochtigheid", "Humidity"), Fmt.percent(values.average()), range)
        }

        private fun uv(slots: List<HourlySlot>): DayFact? {
            val peak = slots.mapNotNull { it.uv }.maxOrNull() ?: return null
            val word = when {
                peak < 3 -> tr("Laag", "Low")
                peak < 6 -> tr("Matig", "Moderate")
                peak < 8 -> tr("Hoog", "High")
                peak < 11 -> tr("Zeer hoog", "Very high")
                else -> tr("Extreem", "Extreme")
            }
            return DayFact(tr("UV-index", "UV index"), "${peak.roundToInt()}", word)
        }

        private fun sun(day: DailyForecast): DayFact? {
            val up = Fmt.clock(day.sunrise) ?: return null
            return DayFact(tr("Zon", "Sun"), up, Fmt.clock(day.sunset)?.let { tr("Onder %s", "Sets %s", it) })
        }

        /** Circular mean: 350° and 10° average to north, not south. */
        fun meanDirection(degrees: List<Double>): Double? {
            if (degrees.isEmpty()) return null
            val radians = degrees.map(Math::toRadians)
            return Math.toDegrees(atan2(radians.sumOf(::sin), radians.sumOf(::cos)))
        }
    }
}
