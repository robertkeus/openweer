package nl.openweer.app.draw

import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import nl.openweer.app.rain.RainClass

/** Cells have hard edges: no smoothing, so neighbours never bleed into each other. */
private fun paint(color: Int) = Paint().apply { this.color = color }

/**
 * Rain over time as stacked cells: a column is as tall as its class and every
 * cell wears its own class colour, so height and colour say the same thing.
 * A null level is unknown: that column stays empty, because a dash means dry.
 * The app, the widgets and the notifications all draw their columns here.
 */
fun Canvas.drawRainColumns(levels: List<Int?>, area: RectF, gap: Float, dash: Float, colors: List<Int>) {
    if (levels.isEmpty()) return
    val pitch = (area.width() + gap) / levels.size
    val row = (area.height() + gap) / RainClass.MAX
    levels.forEachIndexed { i, level ->
        if (level == null) return@forEachIndexed
        val x = area.left + i * pitch
        if (level == 0) drawRect(x, area.bottom - dash, x + pitch - gap, area.bottom, paint(colors[0]))
        for (step in 1..level) {
            val top = area.bottom + gap - step * row
            drawRect(x, top, x + pitch - gap, top + row - gap, paint(colors[step]))
        }
    }
}

/** Rain over time laid flat: one square cell per moment. */
fun Canvas.drawRainStrip(levels: List<Int>, area: RectF, gap: Float, colors: List<Int>) {
    val pitch = (area.width() + gap) / levels.size
    levels.forEachIndexed { i, level ->
        val x = area.left + i * pitch
        drawRect(x, area.top, x + pitch - gap, area.bottom, paint(colors[level]))
    }
}

/** The mark: rain closing in on your spot. Blue cells are the shower, the red one is you. */
fun Canvas.drawMark(left: Float, top: Float, side: Float, rain: List<Int>, you: Int) {
    val cell = side / 3
    fun cell(x: Int, y: Int, color: Int) =
        drawRect(left + x * cell, top + y * cell, left + (x + 1) * cell, top + (y + 1) * cell, paint(color))
    cell(0, 0, rain[4])
    cell(1, 0, rain[3])
    cell(2, 0, rain[1])
    cell(0, 1, rain[3])
    cell(1, 1, you)
    cell(0, 2, rain[1])
}
