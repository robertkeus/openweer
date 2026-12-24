package nl.openweer.app.ui.ask

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.serialization.SerializationException
import nl.openweer.app.net.Chat
import nl.openweer.app.net.ChatContext
import nl.openweer.app.net.ChatTurn
import nl.openweer.app.text.tr
import java.io.IOException

/** One question or answer. [title] is what the screen shows when that is shorter than what the model gets. */
data class Turn(val isQuestion: Boolean, val text: String, val title: String? = null)

/** A ready-made question: the row shows [label], the model gets the longer [prompt]. The same four as on the web. */
data class Starter(val label: String, val prompt: String) {
    companion object {
        val all
            get() = listOf(
                Starter(
                    tr("Wanneer kan ik droog naar buiten?", "When can I go out and stay dry?"),
                    tr(
                        "Op basis van de huidige neerslagverwachting voor mijn locatie, wanneer is het komende 2 uur het meest droog?",
                        "Based on the current rain forecast for my location, when will it be driest in the next 2 hours?",
                    ),
                ),
                Starter(
                    tr("Kan ik nu fietsen?", "Can I cycle now?"),
                    tr(
                        "Is het verstandig om de komende 30 minuten te fietsen op mijn locatie? Houd rekening met regen en intensiteit.",
                        "Is it wise to cycle at my location in the next 30 minutes? Take rain and its intensity into account.",
                    ),
                ),
                Starter(
                    tr("Leg het weer uit", "Explain the weather"),
                    tr(
                        "Leg het huidige weerbeeld op mijn locatie in begrijpelijke taal uit. Geef ook tips voor de komende 2 uur.",
                        "Explain the current weather at my location in plain language. Add tips for the next 2 hours.",
                    ),
                ),
                Starter(
                    tr("Vergelijk met steden in de buurt", "Compare with nearby cities"),
                    tr(
                        "Vergelijk de regen op mijn locatie met andere grote steden in Nederland. Waar is het droger?",
                        "Compare the rain at my location with other large cities in the Netherlands. Where is it drier?",
                    ),
                ),
            )
    }
}

/** The conversation about the weather. It lasts as long as the app stays open. */
class AskModel(private val chat: Chat = Chat()) : ViewModel() {
    val turns = mutableStateListOf<Turn>()
    var answering by mutableStateOf(false)
        private set
    var failed by mutableStateOf(false)
        private set
    private var job: Job? = null

    fun ask(text: String, title: String? = null, context: ChatContext) {
        val question = text.trim().take(LONGEST)
        if (question.isEmpty() || answering) return
        turns += Turn(isQuestion = true, question, title)
        // The server takes twenty turns; the last ones matter.
        val asked = turns.takeLast(19).map { ChatTurn(if (it.isQuestion) "user" else "assistant", it.text.take(LONGEST)) }
        turns += Turn(isQuestion = false, "")
        answering = true
        failed = false
        job = viewModelScope.launch {
            try {
                chat.answer(asked, context).collect { word -> turns[turns.lastIndex] = turns.last().let { it.copy(text = it.text + word) } }
                failed = turns.last().text.isEmpty()
            } catch (e: CancellationException) {
                throw e
            } catch (_: IOException) {
                failed = true
            } catch (_: SerializationException) {
                failed = true
            }
            finish()
        }
    }

    fun stop() {
        job?.cancel()
        finish()
    }

    private fun finish() {
        answering = false
        if (turns.lastOrNull()?.run { !isQuestion && text.isEmpty() } == true) turns.removeAt(turns.lastIndex)
    }

    private companion object {
        const val LONGEST = 4000
    }
}
