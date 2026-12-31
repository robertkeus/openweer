package nl.openweer.app.ui.main

import android.graphics.RectF
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.horizontalDrag
import androidx.compose.foundation.indication
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.systemGestureExclusion
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt
import nl.openweer.app.draw.drawRainColumns
import nl.openweer.app.rain.RainClass
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.Palette
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.InkIndication
import nl.openweer.app.ui.parts.labelStyle
import nl.openweer.app.ui.parts.native
import java.time.ZoneId

// The design's measures.
private val gutter = 28.dp
private val gap = 2.dp
private val cellsTop = 26.dp
private val cellsHeight = 64.dp
private val row = 11.dp
private val tagHeight = 22.dp
private val lineHeight = 96.dp
private val tagWidth = 50.dp

/**
 * The hero control: one column per radar frame at your place, stacked by rain
 * class, so the axis doubles as the legend. Drag to scrub; it snaps to columns.
 * Its times are those of the clock in [zone].
 */
@Composable
fun TimelineChart(columns: List<TimelineColumn>, nowIndex: Int, selected: Int, zone: ZoneId, onSelect: (Int) -> Unit) {
    // The clock above the chart grows without limit; in here there is no room for that.
    val density = LocalDensity.current.run { Density(density, fontScale.coerceAtMost(1.2f)) }
    CompositionLocalProvider(LocalDensity provides density) { Chart(columns, nowIndex, selected, zone, onSelect) }
}

@Composable
private fun Chart(columns: List<TimelineColumn>, nowIndex: Int, selected: Int, zone: ZoneId, onSelect: (Int) -> Unit) {
    val colors = palette
    val measurer = rememberTextMeasurer()
    val haptics = LocalHapticFeedback.current
    val interactions = remember { MutableInteractionSource() }
    val current by rememberUpdatedState(selected)
    val select by rememberUpdatedState { index: Int ->
        val next = index.coerceIn(0, columns.lastIndex)
        if (next != current) {
            // A light tick per column, a firmer one when the cursor passes now.
            haptics.performHapticFeedback(
                if (next == nowIndex) HapticFeedbackType.GestureThresholdActivate else HapticFeedbackType.SegmentFrequentTick,
            )
            onSelect(next)
        }
    }
    val label = tr("Tijdlijn", "Timeline")
    val state = columns.getOrNull(selected)?.let { "${Fmt.time(it.at, zone)}, ${it.kind.title}" } ?: tr("Geen regenbeeld", "No rain data")
    var modifier: Modifier = Modifier.fillMaxWidth().height(116.dp).semantics {
        contentDescription = label
        stateDescription = state
    }
    if (columns.isNotEmpty()) modifier = modifier
        .semantics {
            progressBarRangeInfo = ProgressBarRangeInfo(selected.toFloat(), 0f..columns.lastIndex.toFloat(), columns.size - 2)
            setProgress { select(it.roundToInt()); true }
        }
        .onKeyEvent {
            val step = when (it.key) { Key.DirectionLeft -> -1; Key.DirectionRight -> 1; else -> return@onKeyEvent false }
            if (it.type == KeyEventType.KeyDown) select(current + step)
            true
        }
        .indication(interactions, InkIndication)
        .focusable(interactionSource = interactions)
        .systemGestureExclusion() // scrubbing near the edge is not "back"
        .pointerInput(columns.size) {
            fun at(x: Float) = ((x - gutter.toPx()) / ((size.width - gutter.toPx() + gap.toPx()) / columns.size)).toInt()
            awaitEachGesture {
                val down = awaitFirstDown()
                select(at(down.position.x))
                horizontalDrag(down.id) { change ->
                    change.consume()
                    select(at(change.position.x))
                }
            }
        }
    Canvas(modifier) { TimelinePainter(this, measurer, colors, columns, nowIndex, selected, zone).draw() }
}

private class TimelinePainter(
    private val scope: DrawScope,
    private val measurer: TextMeasurer,
    private val colors: Palette,
    private val columns: List<TimelineColumn>,
    private val nowIndex: Int,
    private val selected: Int,
    private val zone: ZoneId,
) {
    private val pitch = with(scope) { (size.width - gutter.toPx() + gap.toPx()) / columns.size.coerceAtLeast(1) }

    fun draw() = with(scope) {
        axis()
        if (columns.isEmpty()) return@with // no line at the bottom either: that would say "dry"
        val area = RectF(gutter.toPx(), cellsTop.toPx(), size.width, (cellsTop + cellsHeight).toPx())
        native.drawRainColumns(columns.map { it.level }, area, gap.toPx(), gap.toPx(), colors.rainArgb)
        TimelineColumn.ticks(columns, pitch / density).forEach { i ->
            val text = text(Fmt.time(columns[i].at, zone), colors.muted)
            drawText(text, topLeft = Offset(center(i) - text.size.width / 2, 97.dp.toPx()))
        }
        now()
        if (selected != nowIndex) cursor()
    }

    private fun center(i: Int) = with(scope) { gutter.toPx() + (i + 0.5f) * pitch - 1.dp.toPx() }

    private fun text(words: String, color: Color, medium: Boolean = false): TextLayoutResult =
        measurer.measure(words, labelStyle(medium = medium).copy(color = color), maxLines = 1)

    /** "0,1", "1" and "5" beside the cells that start there. */
    private fun axis() = with(scope) {
        for ((step, name) in listOf(1 to Fmt.decimal(0.1), 3 to "1", 5 to "5")) {
            val top = (cellsTop + row * (RainClass.MAX - step)).toPx()
            val text = text(name, colors.muted)
            drawText(text, topLeft = Offset(22.dp.toPx() - text.size.width, top + (row - gap).toPx() / 2 - text.size.height / 2))
            if (step > 1) drawRect(colors.line, Offset(gutter.toPx(), top + row.toPx() - 1.5.dp.toPx()), Size(size.width - gutter.toPx(), 1.dp.toPx()))
        }
    }

    private fun now() = with(scope) {
        val x = gutter.toPx() + nowIndex * pitch - 2.dp.toPx()
        val cursor = center(selected)
        val tag = tagWidth.toPx() / 2
        val measured = text(tr("Gemeten", "Measured"), colors.muted)
        val room = x - 8.dp.toPx() - measured.size.width
        val free = selected == nowIndex || cursor - tag > x - 8.dp.toPx() || cursor + tag < room
        if (room >= 0 && free) drawText(measured, topLeft = Offset(room, middle(measured)))
        drawRect(colors.now, Offset(x, 0f), Size(2.dp.toPx(), lineHeight.toPx()))
        if (selected != nowIndex) return@with
        val nu = text(tr("Nu", "Now"), colors.onNow, medium = true)
        val width = nu.size.width + 16.dp.toPx()
        drawRect(colors.now, Offset(x, 0f), Size(width, tagHeight.toPx()))
        drawText(nu, topLeft = Offset(x + 8.dp.toPx(), middle(nu)))
        val expected = text(tr("Verwacht", "Expected"), colors.muted)
        drawText(expected, topLeft = Offset(x + width + 17.dp.toPx(), middle(expected)))
    }

    private fun cursor() = with(scope) {
        val x = center(selected)
        val time = text(Fmt.time(columns[selected].at, zone), colors.onInk, medium = true)
        val left = (x - tagWidth.toPx() / 2).coerceIn(0f, size.width - tagWidth.toPx())
        drawRect(colors.ink, Offset(x - 1.dp.toPx(), 0f), Size(2.dp.toPx(), lineHeight.toPx()))
        drawRect(colors.ink, Offset(left, 0f), Size(tagWidth.toPx(), tagHeight.toPx()))
        drawText(time, topLeft = Offset(left + (tagWidth.toPx() - time.size.width) / 2, middle(time)))
    }

    private fun middle(text: TextLayoutResult) = with(scope) { (tagHeight.toPx() - text.size.height) / 2 }
}
