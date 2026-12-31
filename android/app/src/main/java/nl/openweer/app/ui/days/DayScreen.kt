package nl.openweer.app.ui.days

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import java.time.Instant
import java.time.ZoneId
import java.time.temporal.ChronoUnit
import nl.openweer.app.R
import nl.openweer.app.rain.RainClass
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.main.MainModel
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.Page
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.SubScreen
import nl.openweer.app.ui.parts.WideButton
import nl.openweer.app.ui.parts.isLargeText
import nl.openweer.app.weather.DailyForecast
import nl.openweer.app.weather.HourlySlot

/** One day, hour by hour. The head comes from the daily forecast, so the screen is never blank while the hours load. */
@Composable
fun DayScreen(model: MainModel, day: DailyForecast, onBack: () -> Unit) {
    LaunchedEffect(Unit) { model.loadHours() }
    val zone = Prefs.place.at.zone
    val slots = model.hours.orEmpty().filter { Fmt.day(it.time, zone) == day.date }
    // Today starts at the current hour; what has been is no forecast.
    val thisHour = Instant.now().truncatedTo(ChronoUnit.HOURS)
    val upcoming = slots.filter { it.time >= thisHour }
    SubScreen(Fmt.dayName(day.date, zone), onBack) {
        Page {
            SkyHeadline(day.sky, day.high, summary(day), Modifier.padding(vertical = 3.dp).heightIn(min = 88.dp))
            when {
                upcoming.isNotEmpty() -> upcoming.forEach {
                    Rule(soft = true)
                    HourRow(it, zone, isNow = it.time == thisHour)
                }
                model.hoursFailed -> {
                    Rule(soft = true)
                    Copy(tr("De uren laden niet.", "The hours won't load."), Modifier.padding(vertical = 20.dp))
                    WideButton(tr("Nu opnieuw proberen", "Try again now"), R.drawable.ic_renew, onClick = model::loadHours)
                }
                model.hours == null -> SkeletonRows(9, 41.dp, 42.dp, 50.dp)
            }
            if (upcoming.isNotEmpty()) Rule()
            Facts(DayFact.of(day, slots))
        }
    }
}

private fun summary(day: DailyForecast): String? {
    val rain = day.rainMm?.let {
        if (it >= RainClass.wet) tr("%s mm verwacht", "%s mm expected", Fmt.decimal(it)) else tr("Geen regen verwacht", "No rain expected")
    }
    val low = day.low?.let { tr("min. %s", "low %s", Fmt.temperature(it)) }
    return listOfNotNull(rain, low).joinToString(", ").ifEmpty { null }
}

/** One hour: time, sky, temperature, and the rain cells lying sideways. */
@Composable
private fun HourRow(slot: HourlySlot, zone: ZoneId, isNow: Boolean) {
    val level = RainClass.level(slot.rainMm ?: 0.0)
    val rain = slot.rainMm?.let(Fmt::rainAmount)
    val temperature = slot.temperature?.let(Fmt::temperature)
    val spoken = listOfNotNull(tr("Nu", "Now").takeIf { isNow }, Fmt.time(slot.time, zone), slot.sky.title, temperature, rain).joinToString(", ")
    Row(
        Modifier.fillMaxWidth().heightIn(min = 41.dp).clearAndSetSemantics { contentDescription = spoken },
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.widthIn(min = 66.dp).padding(end = 8.dp)) {
            Label(
                Fmt.time(slot.time, zone),
                if (isNow) Modifier.background(palette.now).padding(horizontal = 6.dp, vertical = 2.dp) else Modifier,
                if (isNow) palette.onNow else palette.ink, 13, medium = isNow,
            )
        }
        val large = isLargeText
        Glyph(slot.sky.icon, 20.dp)
        Spacer(Modifier.width(if (large) 14.dp else 34.dp))
        Copy(temperature ?: "–", Modifier.widthIn(min = 56.dp), medium = true, maxLines = 1)
        Row(Modifier.weight(1f), Arrangement.spacedBy(2.dp), Alignment.CenterVertically) {
            if (large) return@Row // no room; the amount says it too
            if (level == 0) Cell(palette.rain[0], 2)
            for (step in 1..level) Cell(palette.rain[step], 12)
        }
        if (rain != null) Copy(rain, size = 14, color = if (level == 0) palette.muted else palette.ink, maxLines = 1)
    }
}

@Composable
private fun Cell(color: Color, height: Int) = Spacer(Modifier.size(18.dp, height.dp).background(color))

/** Wind, humidity, UV and sun, two by two. */
@Composable
private fun Facts(facts: List<DayFact>) = Column(Modifier.padding(top = 34.dp), Arrangement.spacedBy(18.dp)) {
    val columns = if (isLargeText) 1 else 2
    facts.chunked(columns).forEach { pair ->
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            pair.forEach { fact ->
                Column(Modifier.weight(1f).semantics(mergeDescendants = true) {}) {
                    Rule(soft = true)
                    Copy(fact.name, Modifier.padding(top = 8.dp), size = 14, color = palette.muted)
                    Display(fact.value, 24, Modifier.padding(top = 3.dp))
                    if (fact.note != null) Copy(fact.note, Modifier.padding(top = 3.dp), size = 14, color = palette.muted)
                }
            }
            if (pair.size < columns) Spacer(Modifier.weight(1f))
        }
    }
}
