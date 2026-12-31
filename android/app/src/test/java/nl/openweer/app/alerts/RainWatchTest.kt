package nl.openweer.app.alerts

import nl.openweer.app.Speaks
import nl.openweer.app.favorites.Favorite
import nl.openweer.app.favorites.QuietHours
import nl.openweer.app.favorites.Threshold
import nl.openweer.app.london
import nl.openweer.app.minutes
import nl.openweer.app.now
import nl.openweer.app.place.Place
import nl.openweer.app.rain
import nl.openweer.app.rain.Rain
import nl.openweer.app.rain.RainSample
import nl.openweer.app.shower
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

class RainWatchTest {
    @get:Rule val dutch = Speaks()

    private val home = Favorite(Place.amsterdam, leadMinutes = 30, threshold = Threshold.MODERATE)

    @Test fun `warns when moderate rain is half an hour away`() {
        // Light rain comes at 14:45, moderate rain at 14:50: that is the one asked for.
        val check = RainWatch.check(home, shower, now, null)
        assertEquals("Bij Amsterdam start over 30 min matige regen.", check.alert?.text)
        assertEquals(minutes(65), check.warnedUntil)
    }

    @Test fun `one shower gives one alert, even when the radar moves it`() {
        val first = RainWatch.check(home, shower, now, null)
        val later = rain(35 to 1.4, 40 to 2.0, 80 to 0.3, 85 to 1.5, 90 to 1.0)
        assertNull(RainWatch.check(home, later, minutes(5), first.warnedUntil).alert)
    }

    @Test fun `the next shower warns again`() {
        val next = rain(150 to 2.0, from = 90, until = 240)
        assertNotNull(RainWatch.check(home, next, minutes(125), minutes(65)).alert)
    }

    @Test fun `too early is a date, not an alert`() {
        val check = RainWatch.check(home.copy(leadMinutes = 15), shower, now, null)
        assertNull(check.alert)
        assertEquals(minutes(15), check.dueAt)
    }

    @Test fun `a little early is better than late`() {
        val check = RainWatch.check(home.copy(leadMinutes = 15), shower, minutes(11), null)
        assertEquals("Bij Amsterdam start over 19 min matige regen.", check.alert?.text)
    }

    @Test fun `two samples for one moment do not stop the check`() {
        val double = Rain(listOf(RainSample(20, 0.0, minutes(20)), RainSample(20, 2.0, minutes(20))))
        assertEquals(minutes(20), RainWatch.check(home, double, now, null).warnedUntil)
    }

    @Test fun `rain that is already here is no news`() {
        val check = RainWatch.check(home, rain(0 to 2.0, 5 to 2.0), now, null)
        assertNull(check.alert)
        assertEquals(minutes(5), check.warnedUntil)
    }

    @Test fun `light rain does not disturb someone who asked for heavy rain`() {
        val drizzle = rain(20 to 0.4, 25 to 0.6)
        assertNull(RainWatch.check(home.copy(threshold = Threshold.HEAVY), drizzle, now, null).alert)
        assertNotNull(RainWatch.check(home.copy(threshold = Threshold.LIGHT), drizzle, now, null).alert)
    }

    @Test fun `quiet hours hold an alert back without using it up`() {
        val check = RainWatch.check(home.copy(quiet = QuietHours(14, 15)), shower, now, null)
        assertNull(check.alert)
        assertNull(check.warnedUntil)
    }

    @Test fun `quiet hours are those of the place`() {
        // 14:20 in Amsterdam is 13:20 in London.
        val british = home.copy(place = Place("Londen", london))
        assertNotNull(RainWatch.check(british.copy(quiet = QuietHours(14, 15)), shower, now, null).alert)
        assertNull(RainWatch.check(british.copy(quiet = QuietHours(13, 14)), shower, now, null).alert)
    }

    @Test fun `quiet hours may run past midnight`() {
        val night = QuietHours(22, 7)
        assertTrue(23 in night && 0 in night && 6 in night)
        assertFalse(7 in night || 21 in night)
    }

    @Test fun `the next check is on time for the next alert`() {
        assertEquals(minutes(10), RainWatch.next(now, emptyList()))
        assertEquals(minutes(10), RainWatch.next(now, listOf(minutes(40))))
        // Asked for in 8 minutes, Android may make it 14: still on time.
        assertEquals(minutes(8), RainWatch.next(now, listOf(minutes(40), minutes(14))))
        assertEquals(minutes(5), RainWatch.next(now, listOf(minutes(1))))
    }

    @Test fun `rain that starts right now is worded as such`() {
        val alert = RainAlert(home, shower, minutes = 0, mmPerHour = 1.2)
        assertEquals("Bij Amsterdam begint nu matige regen.", alert.text)
    }
}
