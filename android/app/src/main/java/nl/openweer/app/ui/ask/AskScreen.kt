package nl.openweer.app.ui.ask

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import nl.openweer.app.R
import nl.openweer.app.net.ChatContext
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.appName
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.main.MainModel
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.GlyphButton
import nl.openweer.app.ui.parts.Headline
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.Skeleton
import nl.openweer.app.ui.parts.SubScreen
import nl.openweer.app.ui.parts.copyStyle
import nl.openweer.app.ui.parts.inkBox

/** Ask about the weather. Questions and answers read as one text, not as bubbles. */
@Composable
fun AskScreen(main: MainModel, onBack: () -> Unit, model: AskModel = viewModel()) {
    val scroll = rememberScrollState()
    fun ask(text: String, title: String? = null) = model.ask(text, title, ChatContext(Prefs.place, main.frame?.at, main.rain))
    // Follow the answer while it grows.
    LaunchedEffect(model.turns.size, model.turns.lastOrNull()?.text?.length) {
        if (model.answering) scroll.animateScrollTo(scroll.maxValue)
    }
    SubScreen(tr("Vraag het", "Ask"), onBack) {
        Column(Modifier.weight(1f).verticalScroll(scroll).padding(horizontal = 20.dp)) {
            Headline(tr("Stel een\nweervraag.", "Ask about\nthe weather."), Modifier.padding(top = 20.dp))
            Copy(
                tr("Een AI-model antwoordt op basis van de laatste meting.", "An AI model answers from the latest reading."),
                Modifier.padding(top = 10.dp, bottom = 20.dp), size = 14, color = palette.muted,
            )
            if (model.turns.isNotEmpty()) Conversation(model)
            if (!model.answering) Starters(model.turns, ::ask)
        }
        Field(model.answering, model::stop) { ask(it) }
    }
}

@Composable
private fun ColumnScope.Conversation(model: AskModel) {
    Rule()
    model.turns.forEach { turn ->
        Column(Modifier.fillMaxWidth().padding(top = 14.dp, bottom = 18.dp), Arrangement.spacedBy(6.dp)) {
            Label(if (turn.isQuestion) tr("Jij", "You") else appName(), color = palette.muted)
            when {
                turn.isQuestion -> Display(turn.title ?: turn.text, 20, maxLines = Int.MAX_VALUE)
                turn.text.isEmpty() -> Waiting()
                else -> SelectionContainer { BasicText(boldMarkdown(turn.text), style = copyStyle().copy(color = palette.ink)) }
            }
        }
        Rule(soft = true)
    }
    if (model.failed) {
        Copy(
            tr("Het antwoord kwam niet door. Probeer het nog eens.", "The answer didn't come through. Please try again."),
            Modifier.padding(vertical = 16.dp).semantics { liveRegion = LiveRegionMode.Polite },
        )
    }
    Box(Modifier.height(28.dp))
}

@Composable
private fun Waiting() {
    val label = tr("Antwoord laden", "Loading answer")
    Column(Modifier.semantics { contentDescription = label; liveRegion = LiveRegionMode.Polite }.padding(vertical = 4.dp), Arrangement.spacedBy(8.dp)) {
        Skeleton(300.dp, 16.dp)
        Skeleton(220.dp, 16.dp)
    }
}

/** The questions that have not been asked yet. */
@Composable
private fun Starters(turns: List<Turn>, ask: (String, String?) -> Unit) {
    val asked = turns.mapNotNull { it.title }
    val open = Starter.all.filter { it.label !in asked }.ifEmpty { return }
    if (turns.isEmpty()) Rule() else {
        Label(tr("Ook handig", "Also useful"), Modifier.padding(bottom = 10.dp), palette.muted)
        Rule(soft = true)
    }
    open.forEach { starter ->
        Row(
            Modifier.fillMaxWidth().clickable(role = Role.Button) { ask(starter.prompt, starter.label) }.heightIn(min = 52.dp).padding(vertical = 8.dp),
            Arrangement.spacedBy(12.dp),
            Alignment.CenterVertically,
        ) {
            Copy(starter.label, Modifier.weight(1f))
            Glyph(R.drawable.ic_arrow_right, 18.dp)
        }
        Rule(soft = true)
    }
}

@Composable
private fun Field(answering: Boolean, onStop: () -> Unit, onSend: (String) -> Unit) {
    val draft = rememberTextFieldState()
    val hint = tr("Stel een vraag", "Ask a question")
    Row(Modifier.padding(horizontal = 20.dp, vertical = 8.dp).fillMaxWidth().height(IntrinsicSize.Min).inkBox()) {
        BasicTextField(
            draft, Modifier.weight(1f).semantics { contentDescription = hint },
            textStyle = copyStyle().copy(color = palette.ink), lineLimits = TextFieldLineLimits.MultiLine(maxHeightInLines = 5),
            cursorBrush = SolidColor(palette.ink),
            decorator = { field ->
                Box(Modifier.heightIn(min = 56.dp).padding(horizontal = 16.dp, vertical = 14.dp), Alignment.CenterStart) {
                    if (draft.text.isEmpty()) Copy(hint, color = palette.muted)
                    field()
                }
            },
        )
        val label = if (answering) tr("Stop", "Stop") else tr("Verstuur", "Send")
        if (answering) {
            Box(
                Modifier.fillMaxHeight().width(56.dp).background(palette.ink).clickable(role = Role.Button, onClick = onStop)
                    .semantics { contentDescription = label },
                Alignment.Center,
            ) { Box(Modifier.height(14.dp).width(14.dp).background(palette.onInk)) }
        } else {
            GlyphButton(R.drawable.ic_arrow_up, label, Modifier.fillMaxHeight().width(56.dp).background(palette.ink), color = palette.onInk) {
                onSend(draft.text.toString())
                draft.clearText()
            }
        }
    }
}
