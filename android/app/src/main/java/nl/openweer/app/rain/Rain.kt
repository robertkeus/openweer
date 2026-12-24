package nl.openweer.app.rain

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import nl.openweer.app.net.Moment
import java.time.Duration
import java.time.Instant

@Serializable
data class RainSample(
    @SerialName("minutes_ahead") val minutesAhead: Int,
    @SerialName("mm_per_h") val mmPerHour: Double,
    @SerialName("valid_at") val validAt: Moment,
) {
    val level get() = RainClass.level(mmPerHour)
    val isWet get() = level > 0
}

/** Rain at one place: the past two hours, the radar's next two, and the hourly model after that. */
@Serializable
data class Rain(val samples: List<RainSample>) {
    /** The newest sample that is not in the future: "now" on the radar's own clock. */
    fun anchor(at: Instant): Instant =
        (samples.lastOrNull { it.validAt <= at } ?: samples.firstOrNull())?.validAt ?: at

    /** The next two hours, [start] included. */
    fun ahead(start: Instant): List<RainSample> {
        val end = start + HORIZON
        return samples.filter { it.validAt in start..end }
    }

    companion object {
        /** How far the radar looks ahead. */
        val HORIZON: Duration = Duration.ofHours(2)
    }
}

/** The sample that covers [at]: within 5 minutes on the radar, within half an hour on the hourly model. */
fun List<RainSample>.nearest(at: Instant): RainSample? {
    val hit = minByOrNull { Duration.between(it.validAt, at).abs() } ?: return null
    val reach = Duration.ofMinutes(if (hit.minutesAhead > 120) 30 else 5)
    return hit.takeIf { Duration.between(it.validAt, at).abs() <= reach }
}
