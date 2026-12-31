package nl.openweer.app.ui.map

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.ui.graphics.toArgb
import androidx.core.graphics.createBitmap
import nl.openweer.app.place.Place
import nl.openweer.app.text.tr
import nl.openweer.app.theme.Palette
import nl.openweer.app.weather.Frame
import nl.openweer.app.weather.FrameKind
import org.maplibre.android.maps.Style
import org.maplibre.android.style.layers.FillLayer
import org.maplibre.android.style.layers.Property
import org.maplibre.android.style.layers.PropertyFactory.fillOpacity
import org.maplibre.android.style.layers.PropertyFactory.iconAllowOverlap
import org.maplibre.android.style.layers.PropertyFactory.iconAnchor
import org.maplibre.android.style.layers.PropertyFactory.iconImage
import org.maplibre.android.style.layers.PropertyFactory.iconOffset
import org.maplibre.android.style.layers.PropertyFactory.rasterFadeDuration
import org.maplibre.android.style.layers.PropertyFactory.rasterOpacity
import org.maplibre.android.style.layers.PropertyFactory.textField
import org.maplibre.android.style.layers.PropertyFactory.textOpacity
import org.maplibre.android.style.layers.RasterLayer
import org.maplibre.android.style.layers.SymbolLayer
import org.maplibre.android.style.layers.TransitionOptions
import org.maplibre.android.style.sources.GeoJsonSource
import org.maplibre.android.style.sources.RasterSource
import org.maplibre.android.style.sources.TileSet
import org.maplibre.geojson.Point
import kotlin.math.roundToInt

/**
 * The radar in one loaded map style. Every frame is its own raster layer below
 * the coastline; a swap only animates opacity, so scrubbing and playing never
 * flash an empty map.
 */
class RadarLayers(private val context: Context, private val style: Style, private val palette: Palette) {
    private val added = mutableSetOf<String>()
    private var active: Frame? = null
    private var reserved: String? = null
    private val density = context.resources.displayMetrics.density

    init {
        val side = (5 * density).roundToInt()
        style.addImage("dot", createBitmap(side, side).sharp().apply { eraseColor(palette.ink.toArgb()) })
    }

    fun show(frames: List<Frame>, current: Frame?, animated: Boolean) {
        (added - frames.map { it.id }.toSet()).forEach(::remove)
        frames.filter { it.id !in added }.sortedBy { it.id != current?.id }.forEach(::add) // what is on screen loads first
        // Radar and hourly model show different rain; a slower dissolve makes the change read as one, not as a glitch.
        val crosses = active != null && current != null && (active?.kind == FrameKind.HOURLY) != (current.kind == FrameKind.HOURLY)
        val fade = TransitionOptions(if (!animated) 0 else if (crosses) 700 else 80, 0)
        for (id in added) {
            val layer = style.getLayerAs<RasterLayer>(layer(id)) ?: continue
            layer.rasterOpacityTransition = fade
            layer.setProperties(rasterOpacity(if (id == current?.id) 1f else HIDDEN))
        }
        showModelGap(current?.gap == true, fade)
        active = current
    }

    /** Greys out what the hourly model does not know, so it does not look dry. */
    private fun showModelGap(shown: Boolean, fade: TransitionOptions) {
        style.getLayerAs<FillLayer>("model-gap")?.apply {
            fillOpacityTransition = fade
            setProperties(fillOpacity(if (shown) 0.8f else 0f))
        }
        style.getLayerAs<SymbolLayer>("model-gap-label")?.apply {
            textOpacityTransition = fade
            setProperties(textField(tr("Geen gegevens", "No data")), textOpacity(if (shown) 1f else 0f))
        }
    }

    private fun add(frame: Frame) {
        val tiles = TileSet("2.1.0", RadarTiles.template(frame, palette)).apply {
            minZoom = 6f
            maxZoom = frame.maxZoom.coerceIn(6, 22).toFloat()
        }
        style.addSource(RasterSource(layer(frame.id), tiles, 256))
        val layer = RasterLayer(layer(frame.id), layer(frame.id)).withProperties(rasterOpacity(HIDDEN), rasterFadeDuration(0f))
        style.addLayerBelow(layer, "coast")
        added += frame.id
    }

    private fun remove(id: String) {
        style.removeLayer(layer(id))
        style.removeSource(layer(id))
        added -= id
    }

    /**
     * Your pin and its label float above the map. An invisible symbol of the
     * same size makes the city names on the map step aside for them.
     */
    fun reserve(place: Place) {
        if (place.name != reserved) {
            reserved = place.name
            val paint = Paint().apply { textSize = 14 * density; typeface = Typeface.DEFAULT_BOLD }
            val width = paint.measureText(place.name.take(80)) + 56 * density
            style.addImage("pin", createBitmap(width.roundToInt(), (36 * density).roundToInt()).sharp())
        }
        val point = Point.fromLngLat(place.at.lon, place.at.lat)
        style.getSourceAs<GeoJsonSource>("pin")?.setGeoJson(point) ?: run {
            style.addSource(GeoJsonSource("pin", point))
            style.addLayer(
                SymbolLayer("pin", "pin").withProperties(
                    iconImage("pin"), iconAnchor(Property.ICON_ANCHOR_LEFT), iconOffset(arrayOf(-12f, 0f)), iconAllowOverlap(true),
                ),
            )
        }
    }

    private fun Bitmap.sharp() = apply { density = context.resources.displayMetrics.densityDpi }

    private companion object {
        /** Not quite zero: the map only loads tiles of layers it draws, and they must be there before the cursor is. */
        const val HIDDEN = 0.002f
        fun layer(id: String) = "radar-$id"
    }
}
