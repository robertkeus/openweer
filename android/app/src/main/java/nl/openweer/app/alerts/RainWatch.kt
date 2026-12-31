package nl.openweer.app.alerts

import nl.openweer.app.favorites.Favorite
import nl.openweer.app.favorites.Threshold
import nl.openweer.app.rain.Rain
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import java.time.Duration
import java.time.Instant

/** One alert to show: in [minutes] it starts to rain as hard as [mmPerHour]. */
data class RainAlert(val favorite: Favorite, val rain: Rain, val minutes: Int, val mmPerHour: Double) {
    val title get() = tr("Regen in aantocht", "Rain on the way")

    /** "Bij Amsterdam start over 25 min zware regen." */
    val text: String
        get() {
            val place = favorite.place.name
            return if (minutes < 1) {
                tr("Bij %s begint nu %s regen.", "At %s, %s rain is starting now.", place, strength())
            } else {
                tr("Bij %1\$s start over %3\$d min %2\$s regen.", "At %1\$s, %2\$s rain starts in %3\$d min.", place, strength(), minutes)
            }
        }

    private fun strength() = when {
        mmPerHour >= Threshold.HEAVY.mmPerHour -> tr("zware", "heavy")
        mmPerHour >= Threshold.MODERATE.mmPerHour -> tr("matige", "moderate")
        else -> tr("lichte", "light")
    }
}

/**
 * Decides, on the phone itself, whether a favourite has to warn now.
 *
 * @property alert what to show, if anything
 * @property warnedUntil the end of the shower this favourite has been warned about
 * @property dueAt when the next alert is expected, so the next check can be on time
 */
data class RainWatch(val alert: RainAlert?, val warnedUntil: Instant?, val dueAt: Instant?) {
    companion object {
        /** The radar moves a shower by a few minutes between two images; that does not make it a new one. */
        private val sameShower = Duration.ofMinutes(15)

        /** A little early is fine, the text says how many minutes are left. Late is not. */
        private val early = Duration.ofMinutes(5)

        fun check(favorite: Favorite, rain: Rain, now: Instant, warnedUntil: Instant?): RainWatch {
            val anchor = rain.anchor(now)
            val ahead = rain.ahead(anchor)
            val start = ahead.firstOrNull { it.mmPerHour >= favorite.threshold.mmPerHour }
                ?: return RainWatch(null, warnedUntil, null)
            val shower = ahead.dropWhile { it.validAt < start.validAt }.takeWhile { it.isWet }
            val end = (shower.lastOrNull() ?: start).validAt

            if (warnedUntil != null && start.validAt <= warnedUntil + sameShower) {
                return RainWatch(null, maxOf(warnedUntil, end), null)
            }
            // It is already here: too late to warn, and no reason to do so in five minutes.
            if (start.validAt <= anchor) return RainWatch(null, end, null)

            val due = start.validAt - Duration.ofMinutes(favorite.leadMinutes.toLong())
            if (due > now + early) return RainWatch(null, warnedUntil, due)
            if (favorite.quiet?.contains(now.atZone(Fmt.zone).hour) == true) return RainWatch(null, warnedUntil, null)

            val minutes = Duration.between(now, start.validAt).toMinutes().toInt().coerceAtLeast(0)
            return RainWatch(RainAlert(favorite, rain, minutes, start.mmPerHour), end, null)
        }

        /**
         * When to look again: every ten minutes, or sooner when an alert is due.
         * Android may run an alarm up to 75% later than asked, so aim that much earlier.
         */
        fun next(now: Instant, dueAt: List<Instant>): Instant {
            val wait = dueAt.minOrNull()?.let { Duration.between(now, it).seconds / 1.75 } ?: Double.MAX_VALUE
            return now.plusSeconds(wait.coerceIn(300.0, 600.0).toLong())
        }
    }
}
