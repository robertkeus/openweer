package nl.openweer.app.ui.map

import android.content.Context
import android.graphics.PointF
import android.view.View
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Place
import nl.openweer.app.text.AppLanguage
import nl.openweer.app.text.Language
import nl.openweer.app.theme.Palette
import nl.openweer.app.weather.Frame
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.gestures.MoveGestureDetector
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.MapLibreMapOptions
import org.maplibre.android.maps.MapView
import org.maplibre.android.maps.Style

/**
 * What the map has to show.
 *
 * @property left and
 * @property bottom the pixels covered by controls or the drawer; the place is centred in what is left
 */
data class RadarContent(
    val place: Place,
    val frames: List<Frame>,
    val frame: Frame?,
    val palette: Palette,
    val left: Int,
    val bottom: Int,
    val animated: Boolean,
    val language: Language = AppLanguage.current,
)

/** Dutch names in the Dutch app. Otherwise the names used in the place itself: "Mons", not "Bergen". */
internal fun basemapNames(style: String, language: Language) =
    if (language == Language.NL) style else style.replace("\"name:nl\"", "\"name\"")

/** The live map. [onPan] fires when someone has moved it and it comes to rest. */
@Composable
fun RadarMap(content: RadarContent, onPan: (Coordinate) -> Unit, modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val map = remember { MapController(context, content) }
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    DisposableEffect(lifecycle) {
        val observer = LifecycleEventObserver { _, event -> map.follow(event) }
        lifecycle.addObserver(observer)
        onDispose {
            lifecycle.removeObserver(observer)
            map.close()
        }
    }
    AndroidView({ map.view }, modifier) {
        map.onPan = onPan
        map.show(content)
    }
}

private class MapController(private val context: Context, private var content: RadarContent) {
    init {
        MapLibre.getInstance(context)
        RadarTiles.install()
    }

    val view = MapView(
        context,
        MapLibreMapOptions.createFromAttributes(context)
            .camera(camera(START_ZOOM)).minZoomPreference(6.0).maxZoomPreference(11.0)
            .rotateGesturesEnabled(false).tiltGesturesEnabled(false)
            // Credits are printed on the map in words; see `MapPanel`.
            .compassEnabled(false).logoEnabled(false).attributionEnabled(false)
            .foregroundLoadColor(content.palette.land.toArgb()),
    )
    var onPan: (Coordinate) -> Unit = {}

    private var map: MapLibreMap? = null
    private var layers: RadarLayers? = null
    private var styled: Pair<Palette, Language>? = null
    private var complete = false
    private var padding = content.left to content.bottom
    private var panned = false
    private var started = Lifecycle.State.INITIALIZED

    init {
        // Everything on the map is also said in words, in the answer and the timeline.
        view.importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
        view.onCreate(null)
        view.addOnDidBecomeIdleListener(::addOtherFrames)
        view.getMapAsync { ready ->
            map = ready
            ready.addOnMoveListener(object : MapLibreMap.OnMoveListener {
                override fun onMoveBegin(detector: MoveGestureDetector) = Unit
                override fun onMove(detector: MoveGestureDetector) { panned = true }
                override fun onMoveEnd(detector: MoveGestureDetector) = Unit
            })
            ready.addOnCameraIdleListener { settled(ready) }
            show(content)
        }
    }

    fun show(next: RadarContent) {
        val moved = !next.place.at.isNear(content.place.at) || padding != next.left to next.bottom
        if (content.frame != null && next.frame?.id != content.frame?.id) complete = true // someone goes through time
        content = next
        val map = map ?: return
        if (styled != next.palette to next.language) load(map, next.palette, next.language) else draw()
        // Pinching zooms around your place, wherever the fingers are.
        map.uiSettings.focalPoint = PointF((view.width + next.left) / 2f, (view.height - next.bottom) / 2f)
        if (!moved) return
        padding = next.left to next.bottom
        val update = CameraUpdateFactory.newCameraPosition(camera(map.cameraPosition.zoom))
        if (next.animated) map.easeCamera(update, 300) else map.moveCamera(update)
    }

    private fun load(map: MapLibreMap, palette: Palette, language: Language) {
        styled = palette to language
        layers = null // a new style starts without our layers
        complete = false
        val json = context.assets.open("basemap-${if (palette.isDark) "dark" else "light"}.json").bufferedReader().use { it.readText() }
        map.setStyle(Style.Builder().fromJson(basemapNames(json, language))) { style ->
            layers = RadarLayers(context, style, palette)
            draw()
            view.postDelayed(::addOtherFrames, 5_000) // also when a font or tile never comes
        }
    }

    /** All frames together are some 300 tiles, so they wait until the first picture is there, city names included. */
    private fun addOtherFrames() {
        if (complete || layers == null) return
        complete = true
        draw()
    }

    private fun draw() = layers?.run {
        show(if (complete) content.frames else listOfNotNull(content.frame), content.frame, content.animated)
        reserve(content.place)
    }

    /** Only a drag picks a new place. Zooming keeps you where you are. */
    private fun settled(map: MapLibreMap) {
        if (!panned) return
        panned = false
        val target = map.cameraPosition.target ?: return
        val at = Coordinate(target.latitude, target.longitude)
        if (at.isNear(content.place.at)) return
        content = content.copy(place = Place(content.place.name, at)) // the map is already there
        onPan(at)
    }

    private fun camera(zoom: Double) = CameraPosition.Builder()
        .target(LatLng(content.place.at.lat, content.place.at.lon)).zoom(zoom)
        .padding(content.left.toDouble(), 0.0, 0.0, content.bottom.toDouble()).build()

    fun follow(event: Lifecycle.Event) {
        started = event.targetState
        when (event) {
            Lifecycle.Event.ON_START -> view.onStart()
            Lifecycle.Event.ON_RESUME -> view.onResume()
            Lifecycle.Event.ON_PAUSE -> view.onPause()
            Lifecycle.Event.ON_STOP -> view.onStop()
            else -> Unit
        }
    }

    /** The map leaves the screen while the app stays open: wind down in the order MapLibre expects. */
    fun close() {
        layers = null
        if (started == Lifecycle.State.RESUMED) view.onPause()
        if (started.isAtLeast(Lifecycle.State.STARTED)) view.onStop()
        view.onDestroy()
    }

    private companion object {
        const val START_ZOOM = 7.3
    }
}
