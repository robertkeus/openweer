package nl.openweer.app.rain

import nl.openweer.app.Speaks
import nl.openweer.app.inAmsterdam
import nl.openweer.app.inLondon
import nl.openweer.app.minutes
import nl.openweer.app.now
import nl.openweer.app.rain
import nl.openweer.app.shower
import nl.openweer.app.text.AppLanguage
import nl.openweer.app.text.Language
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

class RainAnswerTest {
    @get:Rule val dutch = Speaks()

    private fun answer(rain: Rain) = requireNotNull(RainAnswer.of(rain, inAmsterdam, now))

    @Test fun `a shower on its way`() = answer(shower).run {
        assertEquals("Droog tot\n14:45.", headline)
        assertEquals("Een bui van drie kwartier, weer droog vanaf 15:30.", detail)
        assertEquals("Droog tot 14:45", status)
        assertEquals("Regen om 14:45", change)
        assertEquals(5, changeLevel)
        assertFalse(isRaining)
    }

    @Test fun `an answer about London is in London's time`() = requireNotNull(RainAnswer.of(shower, inLondon, now)).run {
        assertEquals("Droog tot\n13:45.", headline)
        assertEquals("Een bui van drie kwartier, weer droog vanaf 14:30.", detail)
        assertEquals("Droog tot 13:45", status)
        assertEquals("Over 40 minuten, 14:00", moment(minutes(40)))
    }

    @Test fun `no rain at all`() = answer(rain()).run {
        assertEquals("Droog.", headline)
        assertEquals("Zeker tot 16:20 droog", status)
        assertEquals("De komende twee uur valt er geen regen.", detail)
    }

    @Test fun `rain that stops`() = answer(rain(-5 to 0.6, 0 to 2.0, 5 to 0.4)).run {
        assertEquals("Regen tot\n14:30.", headline)
        assertEquals("Dit is het hardste moment.", detail)
        assertTrue(isRaining)
        assertEquals(4, levelNow)
    }

    /** It was heavier before, but the line under "Regen tot" looks ahead. */
    @Test fun `while it rains the hardest moment is one still to come`() =
        answer(rain(-15 to 6.0, -10 to 1.0, -5 to 1.0, 0 to 0.6, 5 to 1.2, 10 to 2.4, 15 to 0.4)).run {
            assertEquals("Regen tot\n14:40.", headline)
            assertEquals("Het hardst om 14:30.", detail)
            assertEquals("Het hardst om 14:30. Om 14:40 is het droog.", detail(minutes(5)))
            assertEquals("Dit is het hardste moment. Om 14:40 is het droog.", detail(minutes(10)))
            // Who slides back does get the whole shower.
            assertEquals("Het hardst om 14:05. Om 14:40 is het droog.", detail(minutes(-5)))
        }

    @Test fun `the hardest rain is over`() = answer(rain(-10 to 2.0, -5 to 6.0, 0 to 1.0, 5 to 1.0)).run {
        assertEquals("De hardste regen is voorbij.", detail)
        AppLanguage.current = Language.EN
        assertEquals("The heaviest rain is over.", detail)
    }

    @Test fun `rain past the edge of the radar`() {
        val endless = rain(*(0..120 step 5).map { it to 1.0 }.toTypedArray())
        assertEquals("Regen tot\nna 16:20.", answer(endless).headline)
        val late = rain(*(90..120 step 5).map { it to 1.0 }.toTypedArray())
        assertEquals("Daarna regen, zeker tot 16:20.", answer(late).detail)
    }

    @Test fun `the sentence follows the cursor`() = answer(shower).run {
        assertEquals("Zware bui,\n5,2 mm/u.", headline(minutes(40)))
        assertEquals("Dit is het hardste moment. Om 15:30 is het droog.", detail(minutes(40)))
        assertEquals("Het hardst om 15:00. Om 15:30 is het droog.", detail(minutes(30)))
        assertEquals("Droog.", headline(minutes(80)))
        assertEquals("Zeker tot 16:20 droog.", detail(minutes(80))) // never more certain than the last sample
        assertEquals("Om 14:45 begint het te regenen.", detail(minutes(-10)))
        assertEquals("Geen\nregenbeeld.", headline(minutes(-400)))
    }

    @Test fun `with the hourly model it can stay dry`() {
        val longer = Rain(shower.samples + RainSample(180, 0.0, minutes(180)))
        assertEquals("Daarna blijft het droog.", answer(longer).detail(minutes(80)))
    }

    /** South and east Germany: radar for two hours, no weather model after that. */
    @Test fun `past the radar without the hourly model nothing is known`() = answer(shower).run {
        assertEquals("Hier nog\nonbekend.", headline(minutes(400)))
        assertEquals("De kaart kijkt hier twee uur vooruit. De verwachting per uur staat bij Komende dagen.", detail(minutes(400)))
    }

    @Test fun `moments are relative to now`() = answer(shower).run {
        assertEquals("Nu, 14:20", moment(now))
        assertEquals("Over 40 minuten, 15:00", moment(minutes(40)))
        assertEquals("10 minuten geleden, 14:10", moment(minutes(-10)))
        assertEquals("Over 11 uur, wo 01:20", moment(minutes(660)))
    }

    @Test fun `old samples are no answer`() {
        assertNull(RainAnswer.of(shower, inAmsterdam, minutes(600)))
        assertNull(RainAnswer.of(Rain(emptyList()), inAmsterdam, now))
    }

    @Test fun `classes start at their threshold`() {
        assertEquals(listOf(0, 1, 2, 3, 4, 5, 6), listOf(0.09, 0.1, 0.5, 1.0, 2.0, 5.0, 10.0).map(RainClass::level))
        assertEquals(listOf(0, 2, 3, 4, 5), listOf(0.0, 0.4, 1.7, 4.6, 11.2).map(RainClass::levelOfDay))
    }
}
