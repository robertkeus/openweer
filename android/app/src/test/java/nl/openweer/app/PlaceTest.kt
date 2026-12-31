package nl.openweer.app

import nl.openweer.app.favorites.Favorite
import nl.openweer.app.favorites.Threshold
import nl.openweer.app.net.AppJson
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Place
import nl.openweer.app.weather.Sky
import nl.openweer.app.widget.WidgetData
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

class PlaceTest {
    @get:Rule val dutch = Speaks()
    private val arlon = Coordinate(49.68, 5.81)
    private val berlin = Coordinate(52.52, 13.40)

    @Test fun `positions are rounded to about a kilometre`() {
        assertEquals(Coordinate(52.37, 4.9), Coordinate(52.36761, 4.90413).rounded)
        assertEquals(Coordinate(52.07, 5.13), Favorite.of(Place("Thuis", Coordinate(52.072072072, 5.1307791))).place.at)
    }

    /** London, Belfast, Lerwick, Plymouth, Lowestoft */
    private val british = listOf(london, Coordinate(54.60, -5.93), Coordinate(60.15, -1.15), Coordinate(50.37, -4.14), Coordinate(52.48, 1.75))

    @Test fun `the radar covers the Netherlands, Belgium and Germany`() {
        assertTrue(Place.cities.all { it.at.isCovered })
        assertTrue(arlon.isCovered)
        assertTrue(Coordinate(51.09, 2.59).isCovered) // De Panne
        // Berlin, Munich, Flensburg, Görlitz, Lindau
        listOf(berlin, Coordinate(48.14, 11.58), Coordinate(54.78, 9.44), Coordinate(51.15, 14.97), Coordinate(47.55, 9.69))
            .forEach { assertTrue(it.isCovered) }
    }

    @Test fun `the radar covers the United Kingdom too, and not much beyond`() {
        assertTrue(british.all { it.isCovered })
        // Paris, Oslo, Tórshavn, Galway, north of Denmark
        listOf(Coordinate(48.85, 2.35), Coordinate(59.91, 10.75), Coordinate(62.01, -6.77), Coordinate(53.27, -9.05), Coordinate(56.0, 4.0))
            .forEach { assertFalse(it.isCovered) }
    }

    @Test fun `a place has the clock of its country`() {
        british.forEach { assertEquals(inLondon, it.zone) }
        val edge = Coordinate(51.0, 2.4) // of both boxes
        (Place.cities.map { it.at } + arlon + berlin + Coordinate(51.09, 2.59) + edge).forEach { assertEquals(inAmsterdam, it.zone) }
    }

    @Test fun `the country map shows the country you are in`() {
        val netherlands = Place.amsterdam.at.countryCentre
        assertTrue(Place.cities.all { it.at.countryCentre == netherlands })
        listOf(Coordinate(51.22, 4.40), Coordinate(51.32, 4.94), arlon, Coordinate(50.85, 4.35), Coordinate(51.23, 2.92), Coordinate(50.63, 5.57)).forEach {
            assertEquals(Coordinate(50.6, 4.25), it.countryCentre) // Antwerp, Turnhout, Arlon, Brussels, Ostend, Liège
        }
    }

    @Test fun `in Germany and the United Kingdom the country map stays around you`() {
        british.forEach { assertEquals(it, it.countryCentre) }
        listOf(berlin, Coordinate(50.94, 6.96), Coordinate(49.23, 7.0), Coordinate(53.58, 6.70)).forEach {
            assertEquals(it, it.countryCentre) // Berlin, Cologne, Saarbrücken, Borkum
        }
    }

    @Test fun `map widgets load the area they show, and not much more`() {
        (Place.cities.map { it.at } + arlon + berlin + Coordinate(47.55, 9.69) + british).forEach { at ->
            val (northWest, southEast) = WidgetData.corners(at)
            listOf(at, at.countryCentre).forEach {
                assertTrue(it.lat in southEast.lat + 1.5..northWest.lat - 1.5)
                assertTrue(it.lon in northWest.lon + 2.5..southEast.lon - 2.5)
            }
            assertTrue(northWest.lat - southEast.lat < 6 && southEast.lon - northWest.lon < 8)
        }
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
