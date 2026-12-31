package nl.openweer.app.text

import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.temporal.TemporalAccessor
import kotlin.math.abs
import kotlin.math.roundToInt

/**
 * Every number, time and date the app prints. Times are local to the place they are
 * about, so whoever asks for one says in which zone; see [nl.openweer.app.place.Coordinate.zone].
 */
object Fmt {
    fun day(at: Instant, zone: ZoneId): LocalDate = at.atZone(zone).toLocalDate()

    fun time(at: Instant, zone: ZoneId): String = at.atZone(zone).print("HH:mm")

    /** "Vandaag", "Morgen", "Donderdag" */
    fun dayName(date: LocalDate, zone: ZoneId, now: Instant = Instant.now()): String = when (date) {
        day(now, zone) -> tr("Vandaag", "Today")
        day(now, zone).plusDays(1) -> tr("Morgen", "Tomorrow")
        else -> date.print("EEEE").upperFirst()
    }

    /** "wo" */
    fun shortDay(date: LocalDate): String = date.print("EEE")

    /** The time, with the weekday in front when it is not the same day as [now]. */
    fun timeOrDay(at: Instant, now: Instant, zone: ZoneId): String =
        if (day(at, zone) == day(now, zone)) time(at, zone) else at.atZone(zone).print("EEE HH:mm")

    /** The "05:43" of a local timestamp such as "2027-07-20T05:43". */
    fun clock(local: String?): String? = local?.substringAfter('T', "")?.take(5)?.ifEmpty { null }

    /** One decimal, with a comma in Dutch: "5,2" */
    fun decimal(value: Double): String = "%.1f".format(AppLanguage.current.locale, value)

    fun millimetres(value: Double): String = "${decimal(value)} mm"

    /** "1,7 mm" or "Droog" */
    fun rainAmount(mm: Double): String = if (mm >= 0.1) millimetres(mm) else tr("Droog", "Dry")

    fun rate(mmPerHour: Double): String = decimal(mmPerHour) + tr(" mm/u", " mm/h")

    /** "19°" with a true minus sign, never "−0°" */
    fun temperature(value: Double): String {
        val whole = value.roundToInt()
        return (if (whole < 0) "−" else "") + "${abs(whole)}°"
    }

    fun percent(value: Double): String = "${value.roundToInt()}%"

    fun compass(degrees: Double): String {
        val points = tr("N NO O ZO Z ZW W NW", "N NE E SE S SW W NW").split(" ")
        return points[(degrees.mod(360.0) / 45).roundToInt() % 8]
    }

    /** "drie kwartier", "25 minuten" */
    fun duration(minutes: Int): String = when (minutes) {
        15 -> tr("een kwartier", "a quarter of an hour")
        30 -> tr("een half uur", "half an hour")
        45 -> tr("drie kwartier", "three quarters of an hour")
        60 -> tr("een uur", "an hour")
        75 -> tr("vijf kwartier", "75 minutes")
        90 -> tr("anderhalf uur", "an hour and a half")
        120 -> tr("twee uur", "two hours")
        else -> tr("%d minuten", "%d minutes", minutes)
    }

    private fun TemporalAccessor.print(pattern: String): String =
        DateTimeFormatter.ofPattern(pattern, AppLanguage.current.locale).format(this)
}

/** On the hour or half past. The same on every clock the app shows: their zones differ by whole hours. */
val Instant.isHalfHour: Boolean get() = epochSecond / 60 % 30 == 0L

fun String.upperFirst(): String = replaceFirstChar { it.uppercase(AppLanguage.current.locale) }

fun String.lowerFirst(): String = replaceFirstChar { it.lowercase(AppLanguage.current.locale) }
