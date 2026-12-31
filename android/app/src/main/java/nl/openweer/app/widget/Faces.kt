package nl.openweer.app.widget

import android.content.Context
import android.graphics.PointF
import android.graphics.RectF
import nl.openweer.app.draw.MapWindow
import nl.openweer.app.draw.OutlineMap
import nl.openweer.app.draw.Projection
import nl.openweer.app.draw.Sheet
import nl.openweer.app.rain.RainAnswer
import nl.openweer.app.rain.RainClass
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.isHalfHour
import nl.openweer.app.text.lowerFirst
import nl.openweer.app.text.tr
import nl.openweer.app.weather.DailyForecast
import java.time.ZoneId

private const val EDGE = 16f

fun Sheet.drawFace(context: Context, face: Face, data: WidgetData) {
    fill(palette.paper)
    when (face) {
        Face.RAIN -> rain(data)
        Face.NOW -> now(data)
        Face.DAYS -> days(data)
        Face.MAP -> map(context, data)
    }
}

/** What a screen reader says about a widget. */
fun describe(face: Face, data: WidgetData): String {
    val weather = data.weather?.takeIf { face == Face.NOW }
    val days = data.days?.takeIf { face == Face.DAYS }.orEmpty().take(5).map { day ->
        listOfNotNull(Fmt.dayName(day.date, data.place.at.zone), day.sky.title, day.high?.let(Fmt::temperature), day.rainMm?.let(Fmt::rainAmount)).joinToString(" ")
    }
    val parts = listOf(data.place.name, weather?.temperature?.let(Fmt::temperature), weather?.sky?.title, data.answer?.status ?: noRain())
    return (parts.filterNotNull() + days).joinToString(", ")
}

private fun noRain() = tr("Geen regenbeeld", "No rain data")

/** The line at the top: a red square, because it is about now, and the place. */
private fun Sheet.head(text: String, room: Float = width - 2 * EDGE) {
    box(EDGE, EDGE + 3, 9f, 9f, palette.now)
    copy(text, EDGE + 16, EDGE, medium = true, room = room - 16)
}

/** Half as many columns for narrow places, each the wetter of two. */
private fun RainAnswer.halved() = levels.chunked(2) { it.max() }

private fun Sheet.rain(data: WidgetData) {
    val answer = data.answer
    val title = answer?.headline?.removeSuffix(".") ?: noRain()
    val oneLine = title.replace("\n", " ")
    when {
        height < 110 -> { // one row high: words on the left, columns on the right
            val half = if (width > 250) width * 0.46f else width - 2 * EDGE
            val top = (height - 44) / 2 - EDGE
            canvas.translate(0f, top)
            head(data.place.name, half)
            display(oneLine, EDGE, EDGE + 20, 22f, half)
            canvas.translate(0f, -top)
            if (width > 250) columns(answer?.halved() ?: List(13) { 0 }, RectF(EDGE + half + 20, height / 2 - 18, width - EDGE, height / 2 + 18))
        }
        width < 250 -> {
            head(data.place.name)
            title.split("\n").forEachIndexed { i, line -> display(line, EDGE, EDGE + 22 + i * 24, 24f, width - 2 * EDGE) }
            val foot = height - EDGE - 14
            columns(answer?.halved() ?: List(13) { 0 }, RectF(EDGE, maxOf(EDGE + 78, foot - 52), width - EDGE, foot - 8))
            label(tr("Nu", "Now"), EDGE, foot, palette.muted)
            label(tr("+2 u", "+2 h"), width - EDGE, foot, palette.muted, right = true)
        }
        else -> {
            head(data.place.name, width - 130)
            if (answer != null) label("Radar ${Fmt.time(answer.now, answer.zone)}", width - EDGE, EDGE, palette.muted, right = true)
            display(oneLine, EDGE, EDGE + 24, 28f, width - 2 * EDGE)
            val foot = height - EDGE - 14
            val area = RectF(EDGE, maxOf(EDGE + 64, foot - 96), width - EDGE, foot - 8)
            columns(answer?.levels ?: List(25) { 0 }, area)
            if (answer != null) times(answer, foot)
        }
    }
}

/** "Nu", the whole and half hours that fit, and the time the radar ends. */
private fun Sheet.times(answer: RainAnswer, top: Float) {
    label(tr("Nu", "Now"), EDGE, top, palette.muted)
    label(Fmt.time(answer.horizon, answer.zone), width - EDGE, top, palette.muted, right = true)
    val pitch = (width - 2 * EDGE) / answer.levels.size
    var free = EDGE + 40
    answer.levels.indices.forEach { i ->
        val at = answer.now.plusSeconds(i * 300L)
        val left = EDGE + (i + 0.5f) * pitch - 18
        if (at.isHalfHour && left >= free && left + 36 <= width - EDGE - 56) {
            label(Fmt.time(at, answer.zone), left, top, palette.muted)
            free = left + 60
        }
    }
}

private fun Sheet.now(data: WidgetData) {
    val weather = data.weather
    copy(data.place.name, EDGE, EDGE, medium = true, room = width - 2 * EDGE - 34)
    if (weather != null) icon(weather.sky.icon, width - EDGE - 28, EDGE - 4, 28f)
    val foot = height - EDGE - 20
    val top = maxOf(EDGE + 18, foot - 92)
    display(weather?.temperature?.let(Fmt::temperature) ?: "–", EDGE, top, 56f, width - 2 * EDGE)
    val sky = if (weather == null) tr("Geen meting", "No reading") else weather.sky.title ?: weather.feels.orEmpty()
    copy(sky, EDGE, foot - 23, room = width - 2 * EDGE)
    val answer = data.answer ?: return
    box(EDGE, foot + 3, 9f, 9f, palette.rain[answer.changeLevel])
    copy(answer.change, EDGE + 16, foot, medium = true, room = width - 2 * EDGE - 16)
}

private fun Sheet.days(data: WidgetData) {
    val status = data.answer?.status?.lowerFirst()
    head(listOfNotNull(data.place.name, status).joinToString(", "))
    val days = data.days.orEmpty()
    if (height < 230) {
        val count = ((width - 2 * EDGE + 8) / 64).toInt().coerceIn(1, 8)
        val pitch = (width - 2 * EDGE + 8) / count
        days.take(count).forEachIndexed { i, day -> column(day, data.place.at.zone, i == 0, EDGE + i * pitch, pitch - 8) }
    } else {
        val top = EDGE + 30
        val count = ((height - EDGE - top) / 38).toInt().coerceIn(1, 8)
        val pitch = (height - EDGE - top) / count
        days.take(count).forEachIndexed { i, day -> row(day, data.place.at.zone, i == 0, top + i * pitch, pitch) }
    }
}

/** Today is marked with a heavy line, like a tab. */
private fun Sheet.column(day: DailyForecast, zone: ZoneId, first: Boolean, left: Float, room: Float) {
    val top = maxOf(EDGE + 25, (height - 118) / 2 + 12)
    box(left, top, room, if (first) 3f else 1f, if (first) palette.ink else palette.line)
    copy(if (first) Fmt.dayName(day.date, zone) else Fmt.shortDay(day.date), left, top + 8, 12f, medium = true, room = room)
    icon(day.sky.icon, left, top + 28, 24f)
    display(day.high?.let(Fmt::temperature) ?: "–", left, top + 57, 24f, room)
    rainAmount(day, left, top + 85, 12f, room)
}

private fun Sheet.row(day: DailyForecast, zone: ZoneId, first: Boolean, top: Float, tall: Float) {
    box(EDGE, top, width - 2 * EDGE, 1f, if (first) palette.ink else palette.line)
    val line = top + tall / 2 - 9
    val narrow = width < 280
    copy(Fmt.dayName(day.date, zone), EDGE, line, 14f, medium = true, room = if (narrow) 70f else 86f)
    icon(day.sky.icon, EDGE + if (narrow) 76 else 92, line - 3, 22f)
    if (!narrow) rainAmount(day, EDGE + 132, line, 14f, 90f)
    display(day.high?.let(Fmt::temperature) ?: "–", width - EDGE - 36, line - 3.5f, 18f, right = true)
    copy(day.low?.let(Fmt::temperature) ?: "–", width - EDGE, line, 14f, color = palette.muted, right = true)
}

private fun Sheet.rainAmount(day: DailyForecast, left: Float, top: Float, size: Float, room: Float) {
    val mm = day.rainMm ?: return
    val level = RainClass.levelOfDay(mm)
    box(left, top + size * 0.6f - 4, 8f, 8f, palette.rain[level])
    copy(Fmt.rainAmount(mm), left + 12, top, size, color = if (level == 0) palette.muted else palette.ink, room = room - 12)
}

/** The radar edge to edge, your place in red, the time of the image in the corner. */
private fun Sheet.map(context: Context, data: WidgetData) {
    val here = Projection.point(data.place.at)
    val window = when {
        // Large enough for your country, or a large part of it in Germany and the United Kingdom.
        width >= 250 && height >= 250 -> MapWindow(Projection.point(data.place.at.countryCentre), 1.24f * minOf(width / 364, height / 340), PointF(0.45f, 0.5f))
        width >= 250 -> MapWindow(here, 1.5f, PointF(0.36f, 0.45f))
        else -> MapWindow(here, 1.5f, PointF(0.58f, 0.5f))
    }
    OutlineMap.load(context).draw(canvas, width, height, window, data.tiles.flatMap { it.cells }, palette, showsAllCountries = true)
    val pin = floatArrayOf(here.x, here.y).also(window.matrix(width, height)::mapPoints)
    box(pin[0] - 10, pin[1] - 10, 20f, 20f, palette.paper)
    box(pin[0] - 8, pin[1] - 8, 16f, 16f, palette.now)
    if (width >= 250) { // the answer, on the side with room
        val onLeft = pin[0] > width * 0.6f
        tag(data.answer?.status ?: data.place.name, pin[0] + if (onLeft) -18 else 18, pin[1], onLeft)
    }
    val time = data.radarAt?.let { Fmt.time(it, data.place.at.zone) } ?: noRain()
    box(0f, height - 32, EDGE + 12 + time.length * 7.2f, 32f, palette.paper)
    label(time, EDGE, height - 23, palette.ink, medium = true)
}
