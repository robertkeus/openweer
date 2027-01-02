package nl.openweer.app.rain

import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import kotlin.math.roundToInt

/** What the next two hours bring. */
private sealed interface Outlook {
    data object Dry : Outlook
    data object Raining : Outlook
    data class Starts(val at: Instant) : Outlook
    data class Stops(val at: Instant) : Outlook
}

/**
 * Turns rain samples into the sentences the app opens with: the headline is the
 * answer ("Droog tot 14:45."), the detail explains it.
 *
 * @property now the moment the answer is about: the newest sample that is not in the future
 * @property zone the clock of the place the answer is about
 */
class RainAnswer private constructor(
    private val samples: List<RainSample>,
    private val ahead: List<RainSample>,
    val now: Instant,
    val zone: ZoneId,
) {
    private val outlook: Outlook = run {
        val raining = ahead[0].isWet
        val change = ahead.firstOrNull { it.isWet != raining }?.validAt
        when {
            change == null -> if (raining) Outlook.Raining else Outlook.Dry
            raining -> Outlook.Stops(change)
            else -> Outlook.Starts(change)
        }
    }

    val isRaining get() = ahead[0].isWet
    val levelNow get() = ahead[0].level
    val horizon: Instant get() = ahead.last().validAt

    /** Rain classes for the next two hours, one per five minutes. */
    val levels: List<Int> get() = ahead.map { it.level }

    /** "Droog tot\n14:45." */
    val headline: String
        get() = when (val o = outlook) {
            Outlook.Dry -> tr("Droog.", "Dry.")
            Outlook.Raining -> tr("Regen tot\nna %s.", "Rain until after\n%s.", clock(horizon))
            is Outlook.Starts -> tr("Droog tot\n%s.", "Dry until\n%s.", clock(o.at))
            is Outlook.Stops -> tr("Regen tot\n%s.", "Rain until\n%s.", clock(o.at))
        }

    /** One line for lists: "Droog tot 14:45", "Zeker tot 16:20 droog" */
    val status: String
        get() = when (val o = outlook) {
            Outlook.Dry -> tr("Zeker tot %s droog", "Dry until at least %s", clock(horizon))
            Outlook.Raining -> tr("Zeker tot %s regen", "Rain until at least %s", clock(horizon))
            is Outlook.Starts -> tr("Droog tot %s", "Dry until %s", clock(o.at))
            is Outlook.Stops -> tr("Regen tot %s", "Rain until %s", clock(o.at))
        }

    /** The next change, for a line that already says how it is now: "Regen om 14:45" */
    val change: String
        get() = when (val o = outlook) {
            is Outlook.Starts -> tr("Regen om %s", "Rain at %s", clock(o.at))
            is Outlook.Stops -> tr("Droog vanaf %s", "Dry from %s", clock(o.at))
            else -> status
        }

    /** The class of the rain [change] is about. */
    val changeLevel: Int get() = if (outlook is Outlook.Starts) levels.max() else levelNow

    val detail: String
        get() = when (val o = outlook) {
            Outlook.Dry -> tr("De komende twee uur valt er geen regen.", "No rain for the next two hours.")
            is Outlook.Starts -> {
                // Past the radar the next sample is an hour away: too coarse to promise an end.
                val end = spell(o.at)?.end?.takeIf { it <= horizon }
                if (end == null) {
                    tr("Daarna regen, zeker tot %s.", "Then rain, until at least %s.", clock(horizon))
                } else {
                    val length = Fmt.duration(Duration.between(o.at, end).toMinutes().toInt())
                    tr("Een bui van %s, weer droog vanaf %s.", "A shower of %s, dry again from %s.", length, clock(end))
                }
            }
            else -> peak(now).orEmpty()
        }

    fun headline(cursor: Instant): String {
        if (cursor == now) return headline
        val sample = samples.nearest(cursor) ?: return if (cursor > horizon) tr("Hier nog\nonbekend.", "Not known\nhere yet.") else tr("Geen\nregenbeeld.", "No rain\ndata.")
        return if (sample.isWet) "${RainClass.shower(sample.mmPerHour)},\n${Fmt.rate(sample.mmPerHour)}." else tr("Droog.", "Dry.")
    }

    fun detail(cursor: Instant): String {
        if (cursor == now) return detail
        val sample = samples.nearest(cursor)
            // Past the radar, in the parts of Germany the weather model does not reach.
            ?: return if (cursor > horizon) {
                tr(
                    "De kaart kijkt hier twee uur vooruit. De verwachting per uur staat bij Komende dagen.",
                    "The map looks two hours ahead here. The hourly forecast is under Coming days.",
                )
            } else {
                tr("Voor dit moment is er geen meting.", "There is no reading for this moment.")
            }
        if (sample.isWet) {
            val end = spell(sample.validAt)?.end?.let {
                if (it > now) tr("Om %s is het droog.", "Dry from %s.", clock(it))
                else tr("Om %s werd het droog.", "It turned dry at %s.", clock(it))
            }
            return listOfNotNull(peak(sample.validAt), end).joinToString(" ")
        }
        val next = samples.firstOrNull { it.validAt > sample.validAt && it.isWet }?.validAt
            // Without the hourly model nothing is known past the radar.
            ?: return if (samples.last().validAt > horizon) tr("Daarna blijft het droog.", "It will stay dry after that.")
            else tr("Zeker tot %s droog.", "Dry until at least %s.", clock(horizon))
        return if (next > now) tr("Om %s begint het te regenen.", "Rain starts at %s.", clock(next))
        else tr("Om %s begon het te regenen.", "Rain started at %s.", clock(next))
    }

    /** "Nu, 14:20", "Over 40 minuten, 15:00" */
    fun moment(cursor: Instant): String {
        if (cursor == now) return tr("Nu, %s", "Now, %s", clock(now))
        val minutes = (Duration.between(now, cursor).seconds / 60.0).roundToInt()
        val moment = Fmt.timeOrDay(cursor, now, zone)
        return when {
            minutes < 0 -> tr("%d minuten geleden, %s", "%d minutes ago, %s", -minutes, moment)
            minutes <= 120 -> tr("Over %d minuten, %s", "In %d minutes, %s", minutes, moment)
            else -> tr("Over %d uur, %s", "In %d hours, %s", (minutes / 60.0).roundToInt(), moment)
        }
    }

    private fun clock(at: Instant) = Fmt.time(at, zone)

    private class Spell(val run: List<RainSample>, val end: Instant?)

    /** The unbroken run of rain around the sample at [at], and when it ends if it does. */
    private fun spell(at: Instant): Spell? {
        val i = samples.indexOfFirst { it.validAt == at }
        if (i < 0 || !samples[i].isWet) return null
        val before = samples.subList(0, i).takeLastWhile { it.isWet }
        val after = samples.subList(i, samples.size).takeWhile { it.isWet }
        return Spell(before + after, samples.getOrNull(i + after.size)?.validAt)
    }

    /**
     * The hardest moment of the rain around [at]. From now on that is the hardest still to come:
     * a time that has passed is of no use to someone who looks ahead.
     */
    private fun peak(at: Instant): String? {
        val run = spell(at)?.run ?: return null
        val peak = run.filter { at < now || it.validAt >= now }.maxBy { it.mmPerHour }
        return when {
            peak.validAt != at -> tr("Het hardst om %s.", "Heaviest at %s.", clock(peak.validAt))
            at == now && run.any { it.mmPerHour > peak.mmPerHour } -> tr("De hardste regen is voorbij.", "The heaviest rain is over.")
            else -> tr("Dit is het hardste moment.", "This is the peak.")
        }
    }

    companion object {
        /** For a place in [zone]; null when the samples say nothing about the time after [at]. */
        fun of(rain: Rain, zone: ZoneId, at: Instant = Instant.now()): RainAnswer? {
            val now = rain.anchor(at)
            val ahead = rain.ahead(now)
            // One old sample is no answer: there must be something after now.
            return if (ahead.isEmpty() || ahead.last().validAt < at) null else RainAnswer(rain.samples, ahead, now, zone)
        }
    }
}
