package nl.openweer.app.theme

import android.content.Context
import android.content.res.Configuration
import androidx.compose.runtime.Composable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb

/**
 * Red, white and blue. Blue is rain and nothing else, red is now and your place
 * in it, the rest is ink on paper. Values come straight from `design/tokens`.
 *
 * @property rain the class colours, dry first
 */
class Palette(
    val isDark: Boolean,
    val paper: Color,
    val surface: Color,
    val ink: Color,
    val onInk: Color,
    val muted: Color,
    val faint: Color,
    val line: Color,
    val now: Color,
    val onNow: Color,
    val sea: Color,
    val land: Color,
    val abroad: Color,
    val coast: Color,
    val river: Color,
    val graticule: Color,
    val rain: List<Color>,
) {
    /** For drawing outside Compose: map tiles, widgets, notifications. */
    val rainArgb: List<Int> = rain.map { it.toArgb() }

    companion object {
        val Light = Palette(
            isDark = false,
            paper = Color(0xFFFFFFFF),
            surface = Color(0xFFF3F3F1),
            ink = Color(0xFF0B0B0B),
            onInk = Color(0xFFFFFFFF),
            muted = Color(0xFF636363),
            faint = Color(0xFFA3A3A3),
            line = Color(0xFFDEDEDB),
            now = Color(0xFFE3260C),
            onNow = Color(0xFFFFFFFF),
            sea = Color(0xFFECECE9),
            land = Color(0xFFFFFFFF),
            abroad = Color(0xFFF6F6F4),
            coast = Color(0xFF0B0B0B),
            river = Color(0xFFD3D3CF),
            graticule = Color(0xFFD3D3CF),
            rain = listOf(0xFFE4E4E1, 0xFF8FB6FF, 0xFF5F95FF, 0xFF2F6BF2, 0xFF1C4CC4, 0xFF123490, 0xFF0A1C54).map(::Color),
        )

        /** The ramp flips its anchor, so heavy rain is the brightest thing on the map. */
        val Dark = Palette(
            isDark = true,
            paper = Color(0xFF0B0B0B),
            surface = Color(0xFF1B1B1B),
            ink = Color(0xFFFFFFFF),
            onInk = Color(0xFF0B0B0B),
            muted = Color(0xFFA3A3A3),
            faint = Color(0xFF6B6B6B),
            line = Color(0xFF2E2E2E),
            now = Color(0xFFFF5A3D),
            onNow = Color(0xFF0B0B0B),
            sea = Color(0xFF0B0B0B),
            land = Color(0xFF1E1E1E),
            abroad = Color(0xFF141414),
            coast = Color(0xFF8C8C8C),
            river = Color(0xFF3A3A3A),
            graticule = Color(0xFF262626),
            rain = listOf(0xFF2E2E2E, 0xFF29498F, 0xFF2F62CF, 0xFF4B86FA, 0xFF82AEFF, 0xFFB4CFFF, 0xFFE9F1FF).map(::Color),
        )

        fun of(dark: Boolean) = if (dark) Dark else Light

        /** What the phone itself is set to, for things that live outside the app. */
        fun system(context: Context) =
            of(context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES)
    }
}

val LocalPalette = staticCompositionLocalOf { Palette.Light }

val palette: Palette
    @Composable get() = LocalPalette.current
