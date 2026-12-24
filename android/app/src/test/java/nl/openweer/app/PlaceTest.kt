package nl.openweer.app

import nl.openweer.app.favorites.Favorite
import nl.openweer.app.favorites.Threshold
import nl.openweer.app.net.AppJson
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Place
import nl.openweer.app.weather.Sky
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

class PlaceTest {
    @get:Rule val dutch = Speaks()

    @Test fun `positions are rounded to about a kilometre`() {
        assertEquals(Coordinate(52.37, 4.9), Coordinate(52.36761, 4.90413).rounded)
        assertEquals(Coordinate(52.07, 5.13), Favorite.of(Place("Thuis", Coordinate(52.072072072, 5.1307791))).place.at)
    }

    @Test fun `the radar covers the Netherlands and nothing much beyond`() {
        assertTrue(Place.cities.all { it.at.inNetherlands })
        assertFalse(Coordinate(51.5, -0.12).inNetherlands)
        assertFalse(Coordinate(48.85, 2.35).inNetherlands)
    }

    @Test fun `a favourite survives being saved, also with settings from the future`() {
        val saved = Favorite.of(Place.amsterdam).copy(threshold = Threshold.HEAVY, leadMinutes = 60)
        assertEquals(saved, AppJson.decodeFromString<Favorite>(AppJson.encodeToString(saved)))
        assertEquals("Zware regen, 60 min vooraf", saved.summary)
        val later = AppJson.encodeToString(saved).replaceFirst("{", "{\"sound\":\"bel\",")
        assertEquals(saved, AppJson.decodeFromString<Favorite>(later))
    }

    @Test fun `weather codes have a sky`() {
        val codes = listOf(0, 2, 3, 45, 53, 63, 81, 75, 86, 95, 42, null)
        val skies = listOf(
            Sky.CLEAR, Sky.PARTLY_CLOUDY, Sky.CLOUDY, Sky.FOG, Sky.DRIZZLE, Sky.RAIN, Sky.RAIN, Sky.SNOW, Sky.SNOW, Sky.THUNDER, Sky.CLOUDY, Sky.UNKNOWN,
        )
        assertEquals(skies, codes.map(Sky::ofCode))
    }

    @Test fun `a sky nobody looked at has no word and no drawing`() {
        assertEquals(listOf(Sky.UNKNOWN), Sky.entries.filter { it.title == null })
        assertEquals(listOf(Sky.UNKNOWN), Sky.entries.filter { it.icon == null })
    }
}
