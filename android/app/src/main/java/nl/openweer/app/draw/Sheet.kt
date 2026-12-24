package nl.openweer.app.draw

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Typeface
import androidx.annotation.DrawableRes
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.core.content.res.ResourcesCompat
import androidx.core.graphics.createBitmap
import androidx.core.graphics.withTranslation
import kotlin.math.roundToInt
import nl.openweer.app.R
import nl.openweer.app.theme.Palette

/**
 * A piece of paper to draw on outside Compose, for widgets and notifications:
 * those take no fonts of our own, so they get a picture. All measures are in dp.
 */
class Sheet private constructor(private val context: Context, val canvas: Canvas, val width: Float, val height: Float, val palette: Palette) {
    fun fill(color: Color) = canvas.drawColor(color.toArgb())

    fun box(left: Float, top: Float, width: Float, height: Float, color: Color) =
        canvas.drawRect(left, top, left + width, top + height, Paint().apply { this.color = color.toArgb() })

    fun columns(levels: List<Int>, area: RectF) = canvas.drawRainColumns(levels, area, 2f, 2f, palette.rainArgb)

    fun icon(@DrawableRes id: Int?, left: Float, top: Float, side: Float) {
        if (id == null) return
        val drawable = requireNotNull(ResourcesCompat.getDrawable(context.resources, id, null)).mutate()
        drawable.setTint(palette.ink.toArgb())
        // Drawables take whole numbers only, so draw it large and shrink it.
        drawable.setBounds(0, 0, 240, 240)
        canvas.withTranslation(left, top) {
            scale(side / 240, side / 240)
            drawable.draw(this)
        }
    }

    /** Archivo, for the answer and temperatures. */
    fun display(text: String, left: Float, top: Float, size: Float, room: Float = Float.MAX_VALUE, right: Boolean = false) =
        write(text, left, top, size, R.font.archivo_semibold, null, palette.ink, room, right, if (size >= 24) -0.045f else -0.01f)

    /** Geist Mono, for small labels. */
    fun label(text: String, left: Float, top: Float, color: Color, medium: Boolean = false, right: Boolean = false) =
        write(text, left, top, 12f, if (medium) R.font.geist_mono_medium else R.font.geist_mono_regular, null, color, Float.MAX_VALUE, right, 0f)

    /** The phone's own font. */
    fun copy(
        text: String, left: Float, top: Float, size: Float = 13f, medium: Boolean = false, color: Color = palette.ink,
        room: Float = Float.MAX_VALUE, right: Boolean = false,
    ) = write(text, left, top, size, null, if (medium) "sans-serif-medium" else "sans-serif", color, room, right, 0f)

    /** White words on an ink label, as wide as the words, beside [x] and centred on [y]. */
    fun tag(text: String, x: Float, y: Float, onLeft: Boolean) {
        val wide = Paint().apply { typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL); textSize = 12f }.measureText(text) + 18
        val left = if (onLeft) x - wide else x
        box(left, y - 14, wide, 28f, palette.ink)
        copy(text, left + 9, y - 8, 12f, medium = true, color = palette.onInk)
    }

    /** Writes one line with its top at [top], smaller when it needs more than [room]. */
    private fun write(
        text: String, left: Float, top: Float, size: Float, font: Int?, family: String?,
        color: Color, room: Float, right: Boolean, tracking: Float,
    ) {
        val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG or Paint.LINEAR_TEXT_FLAG).apply {
            typeface = font?.let { ResourcesCompat.getFont(context, it) } ?: Typeface.create(family, Typeface.NORMAL)
            fontFeatureSettings = "tnum"
            letterSpacing = tracking
            textSize = size
            this.color = color.toArgb()
        }
        val fits = (room / paint.measureText(text)).coerceAtMost(1f)
        paint.textSize = size * fits
        val width = paint.measureText(text)
        // Centred on the line it was meant for, so a shrunken line keeps its place.
        val metrics = paint.fontMetrics
        val baseline = top + size * 0.6f - (metrics.ascent + metrics.descent) / 2
        canvas.drawText(text, if (right) left - width else left, baseline, paint)
    }

    companion object {
        /** Draws on a new bitmap of [width] by [height] dp, with round corners when [radius] is set. */
        fun bitmap(context: Context, width: Float, height: Float, palette: Palette, radius: Float = 0f, draw: Sheet.() -> Unit): Bitmap {
            val density = context.resources.displayMetrics.density
            val bitmap = createBitmap((width * density).roundToInt(), (height * density).roundToInt())
            val canvas = Canvas(bitmap).apply { scale(density, density) }
            if (radius > 0) canvas.clipPath(Path().apply { addRoundRect(RectF(0f, 0f, width, height), radius, radius, Path.Direction.CW) })
            Sheet(context, canvas, width, height, palette).draw()
            return bitmap
        }
    }
}
