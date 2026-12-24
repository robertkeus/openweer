package nl.openweer.app.text

import nl.openweer.app.Speaks
import nl.openweer.app.now
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Rule
import org.junit.Test
import java.time.LocalDate

class FmtTest {
    @get:Rule val dutch = Speaks()

    @Test fun `times are Dutch local time`() {
        assertEquals("14:20", Fmt.time(now))
        assertEquals("dinsdag 20 juli", Fmt.fullDay(now))
    }

    @Test fun `days have names`() {
        assertEquals("Vandaag", Fmt.dayName(LocalDate.of(2027, 7, 20), now))
        assertEquals("Morgen", Fmt.dayName(LocalDate.of(2027, 7, 21), now))
        assertEquals("Donderdag", Fmt.dayName(LocalDate.of(2027, 7, 22), now))
        assertEquals("wo", Fmt.shortDay(LocalDate.of(2027, 7, 21)))
    }

    @Test fun `another day gets its weekday in front`() {
        assertEquals("14:20", Fmt.timeOrDay(now, now))
        assertEquals("wo 14:20", Fmt.timeOrDay(now.plusSeconds(86_400), now))
    }

    @Test fun `numbers follow the language`() {
        assertEquals("5,2 mm/u", Fmt.rate(5.2))
        assertEquals("1,7 mm", Fmt.rainAmount(1.7))
        assertEquals("Droog", Fmt.rainAmount(0.04))
        AppLanguage.current = Language.EN
        assertEquals("5.2 mm/h", Fmt.rate(5.2))
        assertEquals("Tuesday 20 July", Fmt.fullDay(now))
    }

    @Test fun `temperatures have a real minus and never a negative zero`() {
        assertEquals("19°", Fmt.temperature(18.6))
        assertEquals("−3°", Fmt.temperature(-2.7))
        assertEquals("0°", Fmt.temperature(-0.3))
    }

    @Test fun `wind comes from eight directions`() {
        assertEquals(listOf("N", "NO", "ZW", "N", "W"), listOf(0.0, 45.0, 230.0, 359.0, -90.0).map(Fmt::compass))
    }

    @Test fun `the clock of a local timestamp`() {
        assertEquals("05:43", Fmt.clock("2027-07-20T05:43"))
        assertNull(Fmt.clock("geen tijd"))
        assertNull(Fmt.clock(null))
    }

    @Test fun `durations are spoken`() {
        assertEquals("drie kwartier", Fmt.duration(45))
        assertEquals("25 minuten", Fmt.duration(25))
    }
}
