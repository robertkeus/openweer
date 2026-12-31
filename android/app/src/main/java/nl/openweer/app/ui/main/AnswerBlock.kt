package nl.openweer.app.ui.main

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Headline
import nl.openweer.app.ui.parts.Skeleton
import nl.openweer.app.ui.parts.WideButton
import nl.openweer.app.ui.parts.isLargeText

/**
 * The first thing you read: one line about rain at your place, now or under the
 * timeline cursor. The map says which, see [nl.openweer.app.ui.map.MapMoment].
 * Where it is [roomy] the line is large.
 */
@Composable
fun AnswerBlock(model: MainModel, roomy: Boolean) {
    Column(
        Modifier.fillMaxWidth().background(palette.paper).padding(horizontal = 20.dp).padding(top = 6.dp, bottom = if (roomy) 29.dp else 14.dp),
        Arrangement.spacedBy(6.dp),
    ) {
        val failure = model.failure
        val answer = model.answer
        when {
            failure != null -> {
                LineHeadline(failure.title, roomy)
                Copy(failure.explanation, size = 14)
                if (failure != Failure.OutsideRadar) {
                    Spacer(Modifier.height(2.dp))
                    WideButton(tr("Nu opnieuw proberen", "Try again now"), R.drawable.ic_renew, onClick = model::reload)
                }
            }
            answer == null -> Loading()
            else -> {
                val cursor = if (model.selected == model.nowIndex) answer.now else model.frame?.at ?: answer.now
                LineHeadline(answer.headline(cursor), roomy)
                Copy(answer.detail(cursor), Modifier.heightIn(min = 21.dp), size = 14)
            }
        }
    }
}

/** The headline on one line, so the map gets the room. Large text keeps two. */
@Composable
private fun LineHeadline(text: String, roomy: Boolean) =
    Headline(if (isLargeText) text else text.replace("\n", " "), size = if (roomy) 76 else 40)

@Composable
private fun Loading() {
    val label = tr("Radar laden", "Loading radar")
    Column(Modifier.clearAndSetSemantics { contentDescription = label }, Arrangement.spacedBy(8.dp)) {
        Skeleton(290.dp, 38.dp)
        Skeleton(320.dp, 21.dp)
    }
}

private val Failure.title: String
    get() = when (this) {
        is Failure.Silent -> tr("De radar\nligt stil.", "The radar\nis down.")
        Failure.Offline -> tr("Geen\nverbinding.", "No\nconnection.")
        Failure.OutsideRadar -> tr("Buiten\nbeeld.", "Out of\nrange.")
    }

private val Failure.explanation: String
    get() = when (this) {
        is Failure.Silent -> tr(
            "Er komen even geen radarbeelden binnen. We proberen het elke minuut opnieuw. De verwachting voor de komende dagen werkt nog wel.",
            "No radar images are coming in right now. We try again every minute. The forecast for the coming days still works.",
        )
        Failure.Offline -> tr(
            "Zonder internet kunnen we de radar niet ophalen. We proberen het elke minuut opnieuw.",
            "Without internet we can't fetch the radar. We try again every minute.",
        )
        Failure.OutsideRadar -> tr(
            "De radar dekt alleen Nederland, België, Duitsland en het Verenigd Koninkrijk. Schuif de kaart terug of kies een plek.",
            "The radar only covers the Netherlands, Belgium, Germany and the United Kingdom. Move the map back or pick a place.",
        )
    }
