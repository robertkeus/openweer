package nl.openweer.app.ui.parts

import android.graphics.RectF
import androidx.annotation.DrawableRes
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import nl.openweer.app.draw.drawMark
import nl.openweer.app.draw.drawRainColumns
import nl.openweer.app.draw.drawRainStrip
import nl.openweer.app.rain.RainAnswer
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette

/** Android's own canvas, for the drawings the app shares with its widgets. */
val DrawScope.native: android.graphics.Canvas get() = drawContext.canvas.nativeCanvas

/** The mark, in the colours of the theme. */
@Composable
fun Mark(side: Dp, modifier: Modifier = Modifier) {
    val colors = palette
    Canvas(modifier.size(side)) { native.drawMark(0f, 0f, size.width, colors.rainArgb, colors.now.toArgb()) }
}

/** Ink between sections, or a hairline ([soft]) between rows. */
@Composable
fun Rule(modifier: Modifier = Modifier, soft: Boolean = false) =
    Spacer(modifier.fillMaxWidth().height(1.dp).background(if (soft) palette.line else palette.ink))

/** A small filled square: red for now, a rain class for how wet a place is. */
@Composable
fun Dot(color: Color, side: Dp = 9.dp) = Spacer(Modifier.size(side).background(color))

/** A line drawing. It grows with the text around it. Without an [icon] it stays empty, so columns keep their width. */
@Composable
fun Glyph(@DrawableRes icon: Int?, size: Dp, modifier: Modifier = Modifier, color: Color = palette.ink) {
    val square = modifier.size(size * LocalDensity.current.fontScale.coerceIn(1f, 1.5f))
    // No description: the words next to it, or the button around it, already say it.
    if (icon == null) Spacer(square) else Image(painterResource(icon), null, square, colorFilter = ColorFilter.tint(color))
}

@Composable
fun RainColumns(levels: List<Int>, modifier: Modifier = Modifier) {
    val colors = palette.rainArgb
    Canvas(modifier) {
        native.drawRainColumns(levels, RectF(0f, 0f, size.width, size.height), 2.dp.toPx(), 2.dp.toPx(), colors)
    }
}

/** The next two hours as 25 flat cells. */
@Composable
fun RainStrip(levels: List<Int>, modifier: Modifier = Modifier) {
    val colors = palette.rainArgb
    Canvas(modifier.fillMaxWidth().height(13.dp)) {
        native.drawRainStrip(levels, RectF(0f, 0f, size.width, size.height), 2.dp.toPx(), colors)
    }
}

/** A place's answer in one line: how wet it is now as a cell, then the words. */
@Composable
fun AnswerLine(answer: RainAnswer?, size: Int = 14, color: Color? = null) {
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        Dot(palette.rain[answer?.levelNow ?: 0])
        Copy(
            answer?.status ?: tr("Geen regenbeeld", "No rain data"),
            size = size,
            color = color ?: if (answer?.isRaining == true) palette.ink else palette.muted,
            maxLines = 1,
        )
    }
}

/** Flat blocks that hold the place of text while it loads. */
@Composable
fun Skeleton(width: Dp, height: Dp, modifier: Modifier = Modifier) =
    Box(modifier.width(width).height(height).background(palette.rain[0]))
