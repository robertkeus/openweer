package nl.openweer.app.ui.main

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Dot
import nl.openweer.app.ui.parts.Headline
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.Skeleton
import nl.openweer.app.ui.parts.WideButton
import java.time.Instant

/**
 * The first thing you read: one sentence about rain at your place, now or under
 * the timeline cursor. Where it is [roomy] it is one large line.
 */
@Composable
fun AnswerBlock(model: MainModel, roomy: Boolean, onShowDays: () -> Unit) {
    Box(Modifier.fillMaxWidth().background(palette.paper).padding(horizontal = 20.dp, vertical = if (roomy) 24.dp else 16.dp)) {
        val failure = model.failure
        val answer = model.answer
        when {
            failure != null -> FailureText(failure, model::reload, onShowDays)
            answer == null -> Loading()
            else -> {
                val atNow = model.selected == model.nowIndex
                val cursor = if (atNow) answer.now else model.frame?.at ?: answer.now
                // "Droog." is one line; the block keeps the height of two, so the map never jumps.
                Box(Modifier.alpha(0f).clearAndSetSemantics {}) { Sentence("X", "X\nX", "X", Color.Transparent, roomy) }
                Sentence(answer.moment(cursor), answer.headline(cursor), answer.detail(cursor), if (atNow) palette.now else palette.ink, roomy)
            }
        }
    }
}

@Composable
private fun Sentence(moment: String, headline: String, detail: String, dot: Color, roomy: Boolean) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        MomentLine(moment, dot)
        if (roomy) Headline(headline.replace("\n", " "), size = 76) else Headline(headline)
        Copy(detail, Modifier.heightIn(min = 21.dp), size = 14)
    }
}

/** A coloured square and a small label: when the answer is about. */
@Composable
private fun MomentLine(text: String, dot: Color) =
    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
        Dot(dot, 10.dp)
        Label(text)
    }

@Composable
private fun Loading() {
    val label = tr("Radar laden", "Loading radar")
    Column(Modifier.clearAndSetSemantics { contentDescription = label }, Arrangement.spacedBy(8.dp)) {
        Skeleton(210.dp, 16.dp)
        Skeleton(250.dp, 42.dp)
        Skeleton(180.dp, 42.dp)
        Skeleton(320.dp, 21.dp)
    }
}

/** Says what is wrong, what still works, and what happens next. */
@Composable
private fun FailureText(failure: Failure, onRetry: () -> Unit, onShowDays: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        MomentLine(failure.moment, palette.now)
        Headline(failure.title)
        Copy(failure.explanation, size = 14)
        if (failure != Failure.OutsideNetherlands) {
            Column(Modifier.padding(top = 8.dp), Arrangement.spacedBy(8.dp)) {
                WideButton(tr("Nu opnieuw proberen", "Try again now"), R.drawable.ic_renew, onClick = onRetry)
                if (failure is Failure.Silent) {
                    WideButton(tr("Bekijk de komende dagen", "See the coming days"), R.drawable.ic_arrow_right, solid = false, onClick = onShowDays)
                }
            }
        }
    }
}

private val Failure.moment: String
    get() = when (this) {
        is Failure.Silent ->
            if (since == null) tr("Geen radarbeeld", "No radar image")
            else tr("Geen nieuw radarbeeld sinds %s", "No new radar image since %s", Fmt.timeOrDay(since, Instant.now()))
        Failure.Offline -> tr("Geen internet", "No internet")
        Failure.OutsideNetherlands -> tr("Buiten Nederland", "Outside the Netherlands")
    }

private val Failure.title: String
    get() = when (this) {
        is Failure.Silent -> tr("De radar\nligt stil.", "The radar\nis down.")
        Failure.Offline -> tr("Geen\nverbinding.", "No\nconnection.")
        Failure.OutsideNetherlands -> tr("Buiten\nbeeld.", "Out of\nrange.")
    }

private val Failure.explanation: String
    get() = when (this) {
        is Failure.Silent -> tr(
            "Het KNMI levert even geen beelden. We proberen het elke minuut opnieuw. De verwachting voor de komende dagen werkt nog wel.",
            "KNMI is not sending images right now. We try again every minute. The forecast for the coming days still works.",
        )
        Failure.Offline -> tr(
            "Zonder internet kunnen we de radar niet ophalen. We proberen het elke minuut opnieuw.",
            "Without internet we can't fetch the radar. We try again every minute.",
        )
        Failure.OutsideNetherlands -> tr(
            "De radar dekt alleen Nederland. Schuif de kaart terug of kies een plek.",
            "The radar only covers the Netherlands. Move the map back or pick a place.",
        )
    }
