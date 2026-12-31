package nl.openweer.app.ui.map

import nl.openweer.app.BuildConfig
import nl.openweer.app.net.bytesUpTo
import nl.openweer.app.net.httpClient
import nl.openweer.app.rain.RadarCells
import nl.openweer.app.theme.Palette
import nl.openweer.app.weather.Frame
import okhttp3.Dispatcher
import okhttp3.Interceptor
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.Response
import okhttp3.ResponseBody.Companion.toResponseBody
import org.maplibre.android.module.http.HttpRequestUtil
import java.io.IOException

/**
 * Turns every radar tile into rain cells before the map sees it. The theme is
 * part of the tile address, so the map's own cache keeps one finished copy per theme.
 */
object RadarTiles {
    private const val THEME = "theme"
    private const val LARGEST = 1024L * 1024

    fun template(frame: Frame, palette: Palette) =
        "${BuildConfig.API_BASE}/tiles/${frame.id}/{z}/{x}/{y}.png?$THEME=${if (palette.isDark) "dark" else "light"}"

    /** Call before the first map exists. */
    fun install() {
        HttpRequestUtil.setLogEnabled(BuildConfig.DEBUG)
        HttpRequestUtil.setOkHttpClient(client)
    }

    private val recolour = Interceptor { chain ->
        val response = chain.proceed(chain.request())
        val theme = chain.request().url.queryParameter(THEME)
        when {
            theme == null -> response
            response.code == 404 -> response.with(RadarCells.dryTile) // no tile means no rain
            !response.isSuccessful -> response
            else -> {
                val png = response.body.bytesUpTo(LARGEST)
                val levels = RadarCells.levels(png) ?: throw IOException("Not a radar tile")
                response.with(
                    when {
                        levels.all { it == 0.toByte() } -> RadarCells.dryTile
                        else -> RadarCells.png(levels, Palette.of(dark = theme == "dark").rainArgb)
                    },
                )
            }
        }
    }

    /** The map asks for 20 things at once. With a queue of its own, the weather itself never waits for tiles. */
    private val client by lazy {
        httpClient.newBuilder().dispatcher(Dispatcher().apply { maxRequestsPerHost = 20 }).addInterceptor(recolour).build()
    }

    private fun Response.with(png: ByteArray): Response = also { if (code == 404) close() }.newBuilder()
        .code(200).message("OK")
        .header("Cache-Control", "public, max-age=300")
        .body(png.toResponseBody("image/png".toMediaType()))
        .build()
}
