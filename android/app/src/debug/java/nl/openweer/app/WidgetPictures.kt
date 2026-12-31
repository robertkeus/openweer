package nl.openweer.app

import android.app.Activity
import android.graphics.Bitmap
import android.os.Bundle
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import nl.openweer.app.draw.Sheet
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Place
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.AppLanguage
import nl.openweer.app.text.Language
import nl.openweer.app.theme.Palette
import nl.openweer.app.widget.Face
import nl.openweer.app.widget.WidgetData
import nl.openweer.app.widget.drawFace
import java.io.File

/**
 * Draws every widget to a picture, for the previews in Android's widget picker
 * and for the store. Run it against fixtures/server.py; see README.md. The place is
 * Amsterdam, or the one in the extra "place": "Berlin,52.52,13.405".
 */
class WidgetPictures : Activity() {
    private val sizes = mapOf(
        Face.RAIN to listOf(344f to 160f, 164f to 160f, 344f to 72f),
        Face.NOW to listOf(164f to 160f),
        Face.DAYS to listOf(344f to 160f, 344f to 360f),
        Face.MAP to listOf(344f to 360f, 344f to 160f, 164f to 160f),
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        MainScope().launch {
            Prefs.place = place()
            val data = withContext(Dispatchers.IO) { WidgetData.load(this@WidgetPictures, Face.entries.toSet()) }
            for (language in Language.entries) {
                AppLanguage.current = language
                sizes.forEach { (face, all) -> all.forEach { (width, height) -> draw(face, width, height, data) } }
            }
            finish()
        }
    }

    private fun place(): Place {
        val (name, lat, lon) = intent.getStringExtra("place")?.split(",") ?: return Place.amsterdam
        return Place(name, Coordinate(lat.toDouble(), lon.toDouble()))
    }

    private fun draw(face: Face, width: Float, height: Float, data: WidgetData) = listOf(Palette.Light, Palette.Dark).forEach { palette ->
        val picture = Sheet.bitmap(this, width, height, palette, radius = 24f) { drawFace(this@WidgetPictures, face, data) }
        val name = "${face.name.lowercase()}-${width.toInt()}x${height.toInt()}-${AppLanguage.current.tag}${if (palette.isDark) "-dark" else ""}.png"
        val file = File(getExternalFilesDir("widgets"), name)
        file.outputStream().use { picture.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }
}
