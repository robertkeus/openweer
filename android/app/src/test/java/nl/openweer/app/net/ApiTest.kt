package nl.openweer.app.net

import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.runBlocking
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer
import nl.openweer.app.Speaks
import nl.openweer.app.london
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Place
import nl.openweer.app.shower
import nl.openweer.app.weather.FrameKind
import nl.openweer.app.weather.Sky
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import java.io.IOException
import java.time.Instant
import java.time.LocalDate

class ApiTest {
    @get:Rule val dutch = Speaks()
    private val server = MockWebServer()
    private val base get() = server.url("").toString().removeSuffix("/")
    private val api by lazy { Api(base) }

    @Before fun start() = server.start()
    @After fun stop() = server.close()

    private fun answer(body: String, code: Int = 200) = server.enqueue(MockResponse(code = code, body = body))

    @Test fun `a position leaves the phone rounded`() = runBlocking {
        answer("""{"lat":52.37,"lon":4.9,"analysis_at":"2027-07-20T12:20:00Z","samples":[{"minutes_ahead":5,"mm_per_h":0.6,"valid_at":"2027-07-20T12:25:00Z"}]}""")
        val rain = api.rain(Coordinate(52.36761, 4.90413))
        assertEquals("/api/rain/52.37/4.9", server.takeRequest().target)
        assertEquals(Instant.parse("2027-07-20T12:25:00Z"), rain.samples.single().validAt)
        assertEquals(2, rain.samples.single().level)
    }

    @Test fun `places the radar does not cover are never sent`() {
        assertThrows(OutsideRadar::class.java) { runBlocking { api.rain(Coordinate(48.85, 2.35)) } }
        assertEquals(0, server.requestCount)
    }

    @Test fun `frames, weather, days and hours`() = runBlocking {
        answer("""{"frames":[{"id":"a","ts":"2027-07-20T12:20:00Z","kind":"nowcast","cadence_minutes":5,"max_zoom":9}],"generated_at":"2027-07-20T12:20:00Z"}""")
        assertEquals(FrameKind.NOWCAST to 9, api.frames().single().run { kind to maxZoom })
        answer("""{"frames":[{"id":"b","ts":"2027-07-20T15:00:00Z","kind":"hourly","cadence_minutes":60,"gap":true}]}""")
        assertEquals(true, api.frames().single().gap)
        answer("""{"station":{"name":"Schiphol"},"current":{"temperature_c":null,"condition":"partly-cloudy","wind_speed_bft":4,"wind_direction_deg":230.1}}""")
        assertEquals("ZW 4 Bft" to Sky.PARTLY_CLOUDY, api.weather(Place.amsterdam.at).run { wind to sky })
        answer("""{"days":[{"date":"2027-07-20","weather_code":95,"temperature_max_c":21.4,"wind_direction_deg":258}]}""")
        assertEquals(LocalDate.of(2027, 7, 20) to Sky.THUNDER, api.forecast(Place.amsterdam.at).single().run { date to sky })
        answer("""{"hours":[{"time":"2027-07-20T14:00:00+02:00","weather_code":61,"uv_index":null,"wind_direction_deg":253}]}""")
        assertEquals(Instant.parse("2027-07-20T12:00:00Z"), api.hours(Place.amsterdam.at).single().time)
    }

    @Test fun `an unknown station network does not break the app`() = runBlocking {
        for (network in listOf("metoffice", "someone-new")) {
            answer("""{"station":{"name":"Heathrow","network":"$network"},"current":{"condition":"cloudy","temperature_c":3}}""")
            assertEquals(3.0, api.weather(london).temperature!!, 0.0)
        }
        assertEquals("/api/weather/51.51/-0.13", server.takeRequest().target)
    }

    @Test fun `an unknown sky does not break the app`() = runBlocking {
        answer("""{"current":{"condition":"hagel-uit-de-toekomst","temperature_c":3}}""")
        assertEquals(Sky.UNKNOWN, api.weather(Place.amsterdam.at).sky)
    }

    @Test fun `a server error keeps its status, and orNull swallows it`() = runBlocking {
        answer("kapot", 503)
        assertEquals(503, assertThrows(HttpError::class.java) { runBlocking { api.frames() } }.status)
        answer("<html>", 200)
        assertNull(orNull { api.frames() })
    }

    @Test fun `a date that cannot be read is a broken answer, not a crash`() = runBlocking {
        answer("""{"frames":[{"id":"a","ts":"","kind":"nowcast"}]}""")
        assertNull(orNull { api.frames() })
        answer("""{"days":[{"date":"morgen","weather_code":1}]}""")
        assertNull(orNull { api.forecast(Place.amsterdam.at) })
    }

    @Test fun `an answer that does not fit in memory is refused`() = runBlocking {
        answer(" ".repeat(4 * 1024 * 1024 + 1))
        assertNull(orNull { api.frames() })
    }

    @Test fun `the same frame twice counts once`() = runBlocking {
        val frame = """{"id":"a","ts":"2027-07-20T12:20:00Z","kind":"nowcast"}"""
        answer("""{"frames":[$frame,$frame]}""")
        assertEquals(1, api.frames().size)
    }

    @Test fun `no tile means no rain`() = runBlocking {
        answer("", 404)
        assertNull(api.tile("a", 7, 65, 42))
        assertEquals("/tiles/a/7/65/42.png", server.takeRequest().target)
    }

    @Test fun `an answer comes in word by word`() = runBlocking {
        answer("data: {\"choices\":[{\"delta\":{\"content\":\"Ja, \"}}]}\n\n: stil\n\ndata: {\"choices\":[{\"delta\":{}}]}\n\ndata: {\"choices\":[{\"delta\":{\"content\":\"ga maar.\"}}]}\n\ndata: [DONE]\n\n")
        val words = Chat(base).answer(listOf(ChatTurn("user", "Kan ik fietsen?")), ChatContext(Place.amsterdam, null, shower)).toList()
        assertEquals(listOf("Ja, ", "ga maar."), words)
        val sent = server.takeRequest().body!!.utf8()
        assertTrue(sent, "\"lat\":52.37,\"lon\":4.9," in sent && "\"language\":\"nl\"" in sent && "cursor_at" !in sent)
    }

    @Test fun `a line without an end is refused`() {
        answer("data: " + "a".repeat(70_000))
        assertThrows(IOException::class.java) {
            runBlocking { Chat(base).answer(listOf(ChatTurn("user", "?")), ChatContext(Place.amsterdam, null, null)).toList() }
        }
    }

    @Test fun `an error from the model is an error here`() {
        answer("data: {\"error\":\"De AI-assistent is even druk.\"}\n\n")
        assertThrows(IOException::class.java) {
            runBlocking { Chat(base).answer(listOf(ChatTurn("user", "?")), ChatContext(Place.amsterdam, null, null)).toList() }
        }
    }

    @Test fun `search results have a name and a region`() = runBlocking {
        answer(
            """[{"place_id":1,"lat":"52.13","lon":"5.04","name":"Maarssen","display_name":"Maarssen, Stichtse Vecht, Utrecht, Nederland"},
               {"place_id":2,"lat":"45.9","lon":"5.0","name":"Te ver","display_name":"Te ver"}]""",
        )
        val found = Nominatim(base).search("maars").single()
        assertEquals("Maarssen" to "Stichtse Vecht, Utrecht", found.place.name to found.region)
        assertEquals("nl,be,de,gb", server.takeRequest().url.queryParameter("countrycodes"))
    }

    @Test fun `a town and its district are one result, a namesake elsewhere is another`() = runBlocking {
        answer(
            """[{"place_id":1,"lat":"50.0023","lon":"5.7173","name":"Bastenaken","display_name":"Bastenaken, Luxemburg, Wallonië, België"},
               {"place_id":2,"lat":"50.0840","lon":"5.7355","name":"Bastenaken","display_name":"Bastenaken, Luxemburg, Wallonië, België"},
               {"place_id":3,"lat":"50.6000","lon":"4.7000","name":"Bastenaken","display_name":"Bastenaken, Namen, Wallonië, België"}]""",
        )
        assertEquals(listOf(1L, 3L), Nominatim(base).search("bastenaken").map { it.id })
    }
}
