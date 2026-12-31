package nl.openweer.app

import nl.openweer.app.place.Coordinate
import nl.openweer.app.rain.Rain
import nl.openweer.app.rain.RainSample
import nl.openweer.app.text.AppLanguage
import nl.openweer.app.text.Language
import org.junit.rules.ExternalResource
import java.time.Instant
import java.time.ZoneId

/** Tuesday 20 July 2027, 14:20 in Amsterdam: the moment of the design. */
val now: Instant = Instant.parse("2027-07-20T12:20:00Z")

fun minutes(count: Int): Instant = now.plusSeconds(count * 60L)

/** Rain every five minutes, from [from] minutes on; dry where nothing is given. */
fun rain(vararg mm: Pair<Int, Double>, from: Int = -30, until: Int = 120): Rain {
    val wet = mm.toMap()
    return Rain((from..until step 5).map { RainSample(it, wet[it] ?: 0.0, minutes(it)) })
}

/** The shower of the design: 14:45 to 15:30, hardest at 15:00. */
val shower = rain(25 to 0.3, 30 to 1.4, 35 to 2.6, 40 to 5.2, 45 to 3.1, 50 to 2.2, 55 to 1.2, 60 to 0.7, 65 to 0.2)

val london = Coordinate(51.51, -0.13)
val inLondon: ZoneId = ZoneId.of("Europe/London")
val inAmsterdam: ZoneId = ZoneId.of("Europe/Amsterdam")

/** Tests expect Dutch, whatever this computer speaks. */
class Speaks(private val language: Language = Language.NL) : ExternalResource() {
    override fun before() {
        AppLanguage.current = language
    }
}
