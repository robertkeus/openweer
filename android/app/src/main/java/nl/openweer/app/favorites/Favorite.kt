package nl.openweer.app.favorites

import kotlinx.serialization.Serializable
import nl.openweer.app.place.Place
import nl.openweer.app.text.tr
import java.util.UUID

/** How hard it has to rain before a favourite warns you. The same steps as the iPhone alerts. */
@Serializable
enum class Threshold(val mmPerHour: Double, val cells: Int) {
    LIGHT(0.1, 1), MODERATE(1.0, 3), HEAVY(4.0, 5);

    val title: String
        get() = when (this) {
            LIGHT -> tr("Licht", "Light")
            MODERATE -> tr("Matig", "Moderate")
            HEAVY -> tr("Zwaar", "Heavy")
        }
}

/** Hours without alerts, on the Dutch clock. [end] itself is no longer quiet; it may be past midnight. */
@Serializable
data class QuietHours(val start: Int = 22, val end: Int = 7) {
    operator fun contains(hour: Int): Boolean =
        if (start < end) hour in start..<end else hour >= start || hour < end
}

/** A saved place, and when it warns you about rain. */
@Serializable
data class Favorite(
    val place: Place,
    val leadMinutes: Int = 30,
    val threshold: Threshold = Threshold.MODERATE,
    val quiet: QuietHours? = null,
    val id: String = UUID.randomUUID().toString(),
) {
    /** "Matige regen, 30 min vooraf" */
    val summary: String
        get() = when (threshold) {
            Threshold.LIGHT -> tr("Lichte regen, %d min vooraf", "Light rain, %d min ahead", leadMinutes)
            Threshold.MODERATE -> tr("Matige regen, %d min vooraf", "Moderate rain, %d min ahead", leadMinutes)
            Threshold.HEAVY -> tr("Zware regen, %d min vooraf", "Heavy rain, %d min ahead", leadMinutes)
        }

    companion object {
        /** With the usual settings. The place is kept no sharper than it may be sent. */
        fun of(place: Place) = Favorite(place.copy(at = place.at.rounded))

        const val MAX = 5
        val leadTimes = listOf(15, 30, 60)
    }
}
