package nl.openweer.app.net

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import nl.openweer.app.BuildConfig
import nl.openweer.app.place.Coordinate
import nl.openweer.app.rain.Rain
import nl.openweer.app.rain.RainSample
import nl.openweer.app.weather.CurrentWeather
import nl.openweer.app.weather.DailyForecast
import nl.openweer.app.weather.ForecastResponse
import nl.openweer.app.weather.Frame
import nl.openweer.app.weather.FramesResponse
import nl.openweer.app.weather.HourlyResponse
import nl.openweer.app.weather.HourlySlot
import nl.openweer.app.weather.WeatherResponse
import okhttp3.OkHttpClient
import okhttp3.Request

/** The place is outside the area the radar covers; nothing was sent. */
class OutsideNetherlands : Exception()

/** One city from [Api.cities]: its rain and its temperature. */
@Serializable
data class CityRain(
    val name: String,
    @SerialName("temperature_c") val temperature: Double? = null,
    val samples: List<RainSample>,
) {
    val rain get() = Rain(samples)
}

@Serializable
private data class CitiesResponse(val places: List<CityRain>)

/** The public API of openweer.nl. Positions leave the phone rounded to about a kilometre. */
class Api(private val base: String = BuildConfig.API_BASE, private val client: OkHttpClient = httpClient) {
    suspend fun frames(): List<Frame> = get<FramesResponse>("/api/frames").frames.distinctBy { it.id }

    suspend fun rain(at: Coordinate): Rain = get("/api/rain/${path(at)}")

    suspend fun cities(): List<CityRain> = get<CitiesResponse>("/api/rain/places").places

    suspend fun weather(at: Coordinate): CurrentWeather = get<WeatherResponse>("/api/weather/${path(at)}").current

    suspend fun forecast(at: Coordinate): List<DailyForecast> = get<ForecastResponse>("/api/forecast/${path(at)}").days

    suspend fun hours(at: Coordinate): List<HourlySlot> = get<HourlyResponse>("/api/forecast/${path(at)}/hourly").hours

    /** A radar tile as the server paints it; null when there is no rain on it. */
    suspend fun tile(frame: String, z: Int, x: Int, y: Int): ByteArray? = try {
        fetch("/tiles/$frame/$z/$x/$y.png") { it }
    } catch (e: HttpError) {
        if (e.status == 404) null else throw e
    }

    private fun path(at: Coordinate): String {
        if (!at.inNetherlands) throw OutsideNetherlands()
        return at.rounded.run { "$lat/$lon" }
    }

    private suspend inline fun <reified T> get(path: String): T = fetch(path) { AppJson.decodeFromString(it.decodeToString()) }

    private suspend fun <T> fetch(path: String, read: (ByteArray) -> T): T = withContext(Dispatchers.IO) {
        client.fetch(Request.Builder().url(base + path).build()).use { read(it.body.bytesUpTo(LARGEST)) }
    }

    companion object {
        private const val LARGEST = 4L * 1024 * 1024
        val shared = Api()
    }
}
