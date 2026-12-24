package nl.openweer.app.rain

import nl.openweer.app.text.tr

/** The six rain classes. Level 0 is dry; 1 to 6 start at 0.1, 0.5, 1, 2, 5 and 10 mm/h. */
object RainClass {
    const val MAX = 6
    private val thresholds = doubleArrayOf(0.1, 0.5, 1.0, 2.0, 5.0, 10.0)
    private val daySteps = doubleArrayOf(1.0, 4.0, 10.0)

    /** From here on it is raining, in mm/h. */
    val wet = thresholds[0]

    fun level(mmPerHour: Double): Int = thresholds.count { mmPerHour >= it }

    /** A day total is a sum, not a rate, so it has its own coarser steps. */
    fun levelOfDay(mm: Double): Int = if (mm < wet) 0 else 2 + daySteps.count { mm > it }

    fun shower(mmPerHour: Double): String = when {
        mmPerHour < 1 -> tr("Lichte bui", "Light shower")
        mmPerHour < 5 -> tr("Matige bui", "Moderate shower")
        else -> tr("Zware bui", "Heavy shower")
    }
}
