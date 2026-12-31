package nl.openweer.app.draw

import android.content.Context
import android.graphics.Canvas
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PointF
import android.graphics.RectF
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import kotlinx.serialization.Serializable
import nl.openweer.app.net.AppJson
import nl.openweer.app.place.Coordinate
import nl.openweer.app.theme.Palette
import kotlin.math.PI
import kotlin.math.atan
import kotlin.math.cos
import kotlin.math.ln
import kotlin.math.sinh
import kotlin.math.tan

/** A square of rain, in map kilometres. */
class RainCell(val area: RectF, val level: Int)

/** Which part of the outlines to show: [center] lies at [anchor] (0 to 1), [scale] pixels per kilometre. */
class MapWindow(private val center: PointF, val scale: Float, private val anchor: PointF = PointF(0.5f, 0.5f)) {
    fun matrix(width: Float, height: Float) = Matrix().apply {
        setTranslate(-center.x, -center.y)
        postScale(scale, scale)
        postTranslate(width * anchor.x, height * anchor.y)
    }

    /** North-west and south-east corner of what is visible. */
    fun corners(width: Float, height: Float): Pair<Coordinate, Coordinate> {
        val points = floatArrayOf(0f, 0f, width, height)
        Matrix().also { matrix(width, height).invert(it) }.mapPoints(points)
        return Projection.coordinate(points[0], points[1]) to Projection.coordinate(points[2], points[3])
    }
}

/**
 * Mercator in kilometres at 52.2° N, from the top left corner of the outlines.
 * The constants belong to `assets/outline.json` (see `design/map`).
 */
object Projection {
    private const val WEST = 1.55
    private val kmPerDegree = 111.32 * cos(52.2 * PI / 180)
    private val north = mercator(54.15)

    fun point(at: Coordinate) =
        PointF(((at.lon - WEST) * kmPerDegree).toFloat(), ((north - mercator(at.lat)) * kmPerDegree).toFloat())

    fun coordinate(x: Float, y: Float) =
        Coordinate(atan(sinh((north - y / kmPerDegree) * PI / 180)) * 180 / PI, x / kmPerDegree + WEST)

    /** A square of the slippy-map grid, from tile fractions at zoom [z]. */
    fun cell(z: Int, x: Double, y: Double, side: Double): RectF {
        val tileKm = 360.0 / (1 shl z) * kmPerDegree
        val left = x * tileKm - (180 + WEST) * kmPerDegree
        val top = (north - 180) * kmPerDegree + y * tileKm
        return RectF(left.toFloat(), top.toFloat(), (left + side * tileKm).toFloat(), (top + side * tileKm).toFloat())
    }

    private fun mercator(latitude: Double) = ln(tan(PI / 4 + latitude * PI / 360)) * 180 / PI
}

/**
 * The Netherlands as plain outlines, for places without a live map: the welcome
 * screen, and with the other countries we cover the widgets. Natural Earth, clipped to the area around the radar.
 */
class OutlineMap private constructor(file: File) {
    @Serializable
    private class File(
        val neighbours: String, val belgium: String, val germany: String, val unitedKingdom: String, val land: String,
        val rivers: String, val lakes: String, val narrows: String, val coast: String, val shower: List<String>,
    )

    private val neighbours = path(file.neighbours)
    private val countries = listOf(file.belgium, file.germany, file.unitedKingdom).map(::path)
    private val land = path(file.land)
    private val rivers = path(file.rivers)
    private val lakes = path(file.lakes)
    private val narrows = path(file.narrows)
    private val coast = path(file.coast)
    private val graticule = Path().apply {
        for (longitude in -11..17) Projection.point(Coordinate(52.0, longitude.toDouble())).x.let { moveTo(it, -1060f); lineTo(it, 1150f) }
        for (latitude in 46..62) Projection.point(Coordinate(latitude.toDouble(), 5.0)).y.let { moveTo(-900f, it); lineTo(1200f, it) }
    }

    /** The design's shower over the coast. An illustration, not weather. */
    val sampleShower: List<RainCell> = file.shower.flatMapIndexed { row, levels ->
        levels.mapIndexedNotNull { column, digit ->
            val level = digit.digitToInt()
            if (level == 0) null else RainCell(RectF(column * 4f, row * 4f, column * 4 + 3.65f, row * 4 + 3.65f), level)
        }
    }

    /** With [showsAllCountries] Belgium, Germany and the United Kingdom are countries of their own, instead of part of what lies around. */
    fun draw(
        canvas: Canvas, width: Float, height: Float, window: MapWindow, cells: List<RainCell>, palette: Palette,
        showsAllCountries: Boolean = false,
    ) {
        canvas.drawColor(palette.sea.toArgb())
        val matrix = window.matrix(width, height)
        fun Path.shown() = Path().also { transform(matrix, it) }
        fun fill(path: Path, color: Color) = canvas.drawPath(path.shown(), paint(color))
        fun stroke(path: Path, color: Color, km: Float) = canvas.drawPath(path.shown(), paint(color).apply {
            style = Paint.Style.STROKE
            strokeJoin = Paint.Join.ROUND
            strokeWidth = km * window.scale
        })
        fill(neighbours, palette.abroad)
        countries.forEach { fill(it, if (showsAllCountries) palette.land else palette.abroad) }
        fill(land, palette.land)
        stroke(graticule, palette.graticule, 0.35f)
        stroke(rivers, palette.river, 0.7f)
        fill(lakes, palette.sea)
        stroke(narrows, palette.sea, 1.7f)
        val flat = Paint()
        cells.forEach { cell ->
            flat.color = palette.rainArgb[cell.level]
            canvas.drawRect(RectF().also { matrix.mapRect(it, cell.area) }, flat)
        }
        val borders = Path(coast)
        if (showsAllCountries) countries.forEach(borders::addPath) // in one stroke: they share borders
        stroke(borders, palette.coast, 0.5f)
    }

    private fun paint(color: Color) = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color.toArgb() }

    /** Reads the `M x yL x y…Z` subset the outlines are written in. */
    private fun path(text: String) = Path().apply {
        fillType = Path.FillType.EVEN_ODD
        text.split("M").filter { it.isNotEmpty() }.forEach { shape ->
            shape.removeSuffix("Z").split("L").forEachIndexed { i, pair ->
                val (x, y) = pair.trim().split(" ").map { it.toFloat() }
                if (i == 0) moveTo(x, y) else lineTo(x, y)
            }
            if (shape.endsWith("Z")) close()
        }
    }

    companion object {
        @Volatile private var loaded: OutlineMap? = null

        fun load(context: Context): OutlineMap = loaded ?: OutlineMap(
            AppJson.decodeFromString(context.assets.open("outline.json").bufferedReader().use { it.readText() }),
        ).also { loaded = it }
    }
}
