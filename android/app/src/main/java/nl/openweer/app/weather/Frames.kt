package nl.openweer.app.weather

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import nl.openweer.app.net.Moment
import nl.openweer.app.text.tr
import java.time.Duration
import java.time.Instant

@Serializable
enum class FrameKind {
    @SerialName("observed") OBSERVED,
    @SerialName("nowcast") NOWCAST,
    @SerialName("hourly") HOURLY;

    val title: String
        get() = when (this) {
            OBSERVED -> tr("Radarmeting", "Radar reading")
            NOWCAST -> tr("Verwachting", "Forecast")
            HOURLY -> tr("Verwachting per uur", "Hourly forecast")
        }
}

/** One radar image: measured, expected, or from the hourly model. */
@Serializable
data class Frame(
    val id: String,
    @SerialName("ts") val at: Moment,
    val kind: FrameKind,
    @SerialName("max_zoom") val maxZoom: Int = 10,
    /** Part of the map has no forecast at this moment. */
    val gap: Boolean = false,
)

@Serializable
data class FramesResponse(val frames: List<Frame>)

/** Which frames are on the timeline. */
object Timeline {
    /** Hours ahead people can choose. Two is the radar; more adds the hourly model. */
    val horizons = listOf(2, 3, 6, 8, 12, 24)

    private val history = Duration.ofMinutes(30)
    private val staleAfter = Duration.ofMinutes(15)

    /** Half an hour back from the newest measurement, and [hours] ahead. */
    fun playable(frames: List<Frame>, hours: Int): List<Frame> {
        val all = frames.sortedBy { it.at }
        val anchor = (all.lastOrNull { it.kind == FrameKind.OBSERVED } ?: all.lastOrNull() ?: return emptyList()).at
        return all.filter { it.at in anchor - history..anchor + Duration.ofHours(hours.toLong()) }
    }

    /** Index of "now": the newest frame that is not in the future. */
    fun nowIndex(playable: List<Frame>, now: Instant = Instant.now()): Int =
        playable.indexOfLast { it.at <= now }.coerceAtLeast(0)

    /** When the newest radar image was made, if that is too long ago to say anything about now. */
    fun staleSince(frames: List<Frame>, now: Instant = Instant.now()): Instant? =
        frames.filter { it.kind != FrameKind.HOURLY }.maxOfOrNull { it.at }
            ?.takeIf { Duration.between(it, now) > staleAfter }
}
