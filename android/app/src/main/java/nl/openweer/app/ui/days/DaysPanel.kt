package nl.openweer.app.ui.days

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.rain.RainClass
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.main.MainModel
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.Dot
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.Skeleton
import nl.openweer.app.ui.parts.WideButton
import nl.openweer.app.ui.parts.copyStyle
import nl.openweer.app.ui.parts.isLargeText
import nl.openweer.app.weather.CurrentWeather
import nl.openweer.app.weather.DailyForecast
import nl.openweer.app.weather.Sky
import java.time.ZoneId

/** The weather now and the next eight days. */
@Composable
fun DaysPanel(model: MainModel, padding: PaddingValues, onSelect: (DailyForecast) -> Unit) {
    val weather = model.weather
    Column(
        Modifier.background(palette.paper).verticalScroll(rememberScrollState())
            .padding(padding).padding(horizontal = 20.dp).padding(bottom = 24.dp),
    ) {
        if (weather != null) Now(weather)
        Spacer(Modifier.height(if (weather == null) 20.dp else 44.dp))
        Rule()
        Row(Modifier.fillMaxWidth().heightIn(min = 41.dp), Arrangement.SpaceBetween, Alignment.CenterVertically) {
            Label(tr("Komende dagen", "Coming days"), Modifier.semantics { heading() })
            Label(tr("Max. en min.", "High and low"), color = palette.muted)
        }
        val days = model.days
        when {
            days != null -> days.forEach { day ->
                Rule(soft = true)
                DayRow(day, Prefs.place.at.zone) { onSelect(day) }
            }
            model.daysFailed -> {
                Rule(soft = true)
                Copy(tr("De verwachting laadt niet.", "The forecast won't load."), Modifier.padding(vertical = 20.dp))
                WideButton(tr("Nu opnieuw proberen", "Try again now"), R.drawable.ic_renew, onClick = model::reload)
            }
            else -> SkeletonRows(8, 54.dp, 84.dp, 60.dp)
        }
    }
}

/** Rows of blocks that hold the place of a list while it loads. */
@Composable
fun SkeletonRows(count: Int, height: Dp, left: Dp, right: Dp) = repeat(count) {
    Rule(soft = true)
    Row(Modifier.fillMaxWidth().height(height), Arrangement.SpaceBetween, Alignment.CenterVertically) {
        Skeleton(left, 14.dp)
        Skeleton(right, 14.dp)
    }
}

/** The station's report: sky, temperature, and up to three facts. */
@Composable
private fun Now(weather: CurrentWeather) {
    SkyHeadline(
        weather.sky, weather.temperature, weather.feels, Modifier.padding(top = 4.dp).heightIn(min = 92.dp),
    )
    val facts = listOfNotNull(
        weather.wind?.let { tr("Wind", "Wind") to it },
        weather.humidity?.let { tr("Vochtigheid", "Humidity") to Fmt.percent(it) },
        weather.rain24h?.let { tr("Regen 24 u", "Rain 24 h") to Fmt.millimetres(it) },
    )
    if (isLargeText) facts.forEach { Fact(it, Modifier.padding(bottom = 12.dp)) }
    else Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) { facts.forEach { Fact(it, Modifier.weight(1f)) } }
}

@Composable
private fun Fact(fact: Pair<String, String>, modifier: Modifier) = Column(modifier.semantics(mergeDescendants = true) {}) {
    Rule(soft = true)
    Copy(fact.first, Modifier.padding(top = 6.dp), size = 14, color = palette.muted)
    Copy(fact.second, Modifier.padding(top = 2.dp), medium = true)
}

/** Glyph, large temperature, and two lines of words. */
@Composable
fun SkyHeadline(sky: Sky, temperature: Double?, note: String?, modifier: Modifier = Modifier) = FlowRow(
    modifier.fillMaxWidth().semantics(mergeDescendants = true) {},
    Arrangement.spacedBy(16.dp),
    Arrangement.Center,
    Alignment.CenterVertically,
) {
    if (sky.icon != null) Glyph(sky.icon, 42.dp)
    if (temperature != null) Display(Fmt.temperature(temperature), 56)
    Column {
        sky.title?.let { Copy(it, size = 14, medium = true) }
        if (note != null) Copy(note, size = 14, color = palette.muted)
    }
}

/** One day: name, sky, rain, warmest and coldest. */
@Composable
private fun DayRow(day: DailyForecast, zone: ZoneId, onClick: () -> Unit) {
    val name = Fmt.dayName(day.date, zone)
    val high = day.high?.let(Fmt::temperature) ?: "–"
    val low = day.low?.let(Fmt::temperature) ?: "–"
    val spoken = listOfNotNull(
        name, day.sky.title, day.rainMm?.let(Fmt::rainAmount), tr("maximaal %s", "high %s", high), tr("minimaal %s", "low %s", low),
    ).joinToString(", ")
    val row = Modifier.fillMaxWidth().clickable(onClickLabel = tr("Toon deze dag per uur", "Show this day by the hour"), onClick = onClick)
        .semantics(mergeDescendants = true) { contentDescription = spoken }
    if (isLargeText) {
        Column(row.padding(vertical = 12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Copy(name, Modifier.weight(1f).clearAndSetSemantics {}, medium = true, maxLines = 1)
                Temperatures(high, low)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
                Glyph(day.sky.icon, 24.dp)
                RainOfDay(day.rainMm)
            }
        }
    } else {
        Row(row.heightIn(min = 54.dp), verticalAlignment = Alignment.CenterVertically) {
            Copy(name, Modifier.width(104.dp).clearAndSetSemantics {}, medium = true, maxLines = 1)
            Glyph(day.sky.icon, 24.dp)
            RainOfDay(day.rainMm, Modifier.weight(1f).padding(start = 20.dp))
            Temperatures(high, low)
        }
    }
}

@Composable
private fun RainOfDay(mm: Double?, modifier: Modifier = Modifier) =
    Row(modifier.clearAndSetSemantics {}, Arrangement.spacedBy(8.dp), Alignment.CenterVertically) {
        if (mm == null) return@Row
        val level = RainClass.levelOfDay(mm)
        Dot(palette.rain[level])
        Copy(Fmt.rainAmount(mm), size = 14, color = if (level == 0) palette.muted else palette.ink, maxLines = 1)
    }

@Composable
private fun Temperatures(high: String, low: String) = Row(Modifier.clearAndSetSemantics {}, verticalAlignment = Alignment.CenterVertically) {
    Display(high, 20)
    BasicText(low, Modifier.widthIn(min = 44.dp).padding(start = 10.dp), copyStyle().copy(color = palette.muted, textAlign = TextAlign.End))
}
