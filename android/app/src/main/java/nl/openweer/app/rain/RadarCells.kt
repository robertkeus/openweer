package nl.openweer.app.rain

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Paint
import androidx.core.graphics.createBitmap
import java.io.ByteArrayOutputStream
import kotlin.math.roundToInt

/**
 * Redraws a radar tile as square rain cells. The server paints tiles in its old
 * palette, because released apps read them; this maps each palette colour back
 * to its class and draws one cell per block of 8x8 pixels. The web app and the
 * iPhone app follow the same rule, so all maps look alike.
 */
object RadarCells {
    const val TILE = 256

    /** Cells per side of a tile. */
    const val PER_SIDE = 32
    private const val BLOCK = TILE / PER_SIDE
    private const val CELL = 16

    /** The server's palette without alpha, with the class each colour stands for. */
    private val serverPalette = listOf(
        0x9BC3F1 to 1, 0x5C8EE8 to 2, 0x1F5DD0 to 3, 0xF5D52D to 4,
        0xF59F2D to 5, 0xE6353D to 6, 0xA3151F to 6, 0xC026D3 to 6,
    )

    /** Classes of the 32x32 cells of a tile, row by row; null when [png] is no 256 px image. */
    fun levels(png: ByteArray): ByteArray? {
        // Look at the size first: a small file can hold an image that does not fit in memory.
        val size = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(png, 0, png.size, size)
        if (size.outWidth != TILE || size.outHeight != TILE) return null
        // Without premultiplied alpha the palette bytes come through untouched.
        val options = BitmapFactory.Options().apply { inPremultiplied = false }
        val bitmap = BitmapFactory.decodeByteArray(png, 0, png.size, options) ?: return null
        val pixels = IntArray(TILE * TILE)
        bitmap.getPixels(pixels, 0, TILE, 0, 0, TILE, TILE)
        return levels(pixels)
    }

    /** A cell's class is the mean of its pixels' classes, dry counting as 0, rounded. */
    fun levels(argb: IntArray): ByteArray {
        val sums = IntArray(PER_SIDE * PER_SIDE)
        val known = HashMap<Int, Int>() // a tile holds a handful of colours
        argb.forEachIndexed { i, pixel ->
            val level = known.getOrPut(pixel) { classify(pixel) }
            sums[i / TILE / BLOCK * PER_SIDE + i % TILE / BLOCK] += level
        }
        return ByteArray(sums.size) { (sums[it] / (BLOCK * BLOCK).toDouble()).roundToInt().toByte() }
    }

    fun classify(argb: Int): Int {
        if (argb ushr 24 == 0) return 0
        fun channel(color: Int, shift: Int) = color shr shift and 0xFF
        return serverPalette.minBy { (color, _) ->
            listOf(16, 8, 0).sumOf { shift ->
                val d = channel(color, shift) - channel(argb, shift)
                d * d
            }
        }.second
    }

    /** A 512 px PNG with 15x15 cells on a 16 px grid. [colors] holds the class colours, dry first. */
    fun png(levels: ByteArray, colors: List<Int>): ByteArray {
        val side = PER_SIDE * CELL
        val bitmap = createBitmap(side, side)
        val canvas = Canvas(bitmap)
        val paint = Paint()
        levels.forEachIndexed { i, level ->
            if (level > 0) {
                paint.color = colors[level.toInt()]
                val x = i % PER_SIDE * CELL.toFloat()
                val y = i / PER_SIDE * CELL.toFloat()
                canvas.drawRect(x, y, x + CELL - 1, y + CELL - 1, paint)
            }
        }
        return bitmap.toPng()
    }

    /** One clear pixel: most tiles are dry, and a full-size one costs a megabyte of memory. */
    val dryTile: ByteArray by lazy { createBitmap(1, 1).toPng() }

    private fun Bitmap.toPng(): ByteArray =
        ByteArrayOutputStream().also { compress(Bitmap.CompressFormat.PNG, 100, it) }.toByteArray()
}
