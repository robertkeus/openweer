package nl.openweer.app.ui

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import kotlinx.coroutines.withTimeout
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer
import nl.openweer.app.Speaks
import nl.openweer.app.net.Chat
import nl.openweer.app.net.ChatContext
import nl.openweer.app.place.Place
import nl.openweer.app.ui.ask.AskModel
import nl.openweer.app.ui.ask.Turn
import nl.openweer.app.ui.ask.boldMarkdown
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class AskModelTest {
    @get:Rule val dutch = Speaks()
    private val server = MockWebServer()

    @Before fun start() {
        Dispatchers.setMain(Dispatchers.Default.limitedParallelism(1))
        server.start()
    }

    @After fun stop() {
        server.close()
        Dispatchers.resetMain()
    }

    private fun ask(body: String): AskModel {
        server.enqueue(MockResponse(body = body))
        val model = AskModel(Chat(server.url("").toString().removeSuffix("/")))
        model.ask("De lange vraag", "Kort", ChatContext(Place.amsterdam, null, null))
        runBlocking { withTimeout(5_000) { while (model.answering) delay(10) } }
        return model
    }

    @Test fun `the answer holds the answer, not the question`() {
        val model = ask("data: {\"choices\":[{\"delta\":{\"content\":\"Ja, \"}}]}\n\ndata: {\"choices\":[{\"delta\":{\"content\":\"nu.\"}}]}\n\n")
        assertEquals(listOf(Turn(true, "De lange vraag", "Kort"), Turn(false, "Ja, nu.")), model.turns.toList())
        assertFalse(model.failed)
    }

    @Test fun `no answer is a failure, and leaves no empty turn`() {
        val model = ask("data: [DONE]\n\n")
        assertTrue(model.failed)
        assertEquals(1, model.turns.size)
    }

    @Test fun `bold stays, stars go`() {
        val text = boldMarkdown("Houd het bij **25 minuten**.\n* Neem een jas")
        assertEquals("Houd het bij 25 minuten.\n• Neem een jas", text.text)
        assertEquals("25 minuten", text.spanStyles.single().run { text.text.substring(start, end) })
    }
}
