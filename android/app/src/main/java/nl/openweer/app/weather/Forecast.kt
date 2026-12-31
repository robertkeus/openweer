package nl.openweer.app.weather

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import nl.openweer.app.net.Day
import nl.openweer.app.net.Moment
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr

/** What the nearest weather station reports. */
@Serializable
data class CurrentWeather(
    @SerialName("temperature_c") val temperature: Double? = null,
    @SerialName("feels_like_c") val feelsLike: Double? = null,
    @SerialName("condition") val sky: Sky = Sky.UNKNOWN,
    @SerialName("wind_speed_bft") val windForce: Int? = null,
    @SerialName("wind_direction_deg") val windDirection: Double? = null,
    @SerialName("humidity_pct") val humidity: Double? = null,
    @SerialName("rainfall_24h_mm") val rain24h: Double? = null,
) {
    /** "ZW 4 Bft"; null when the station reports no wind. */
    val wind: String?
        get() = windForce?.let { listOfNotNull(windDirection?.let(Fmt::compass), "$it Bft").joinToString(" ") }

    /** "Voelt als 5°" */
    val feels: String?
        get() = feelsLike?.let { tr("Voelt als %s", "Feels like %s", Fmt.temperature(it)) }
}

@Serializable
data class WeatherResponse(val current: CurrentWeather)

@Serializable
data class DailyForecast(
    val date: Day,
    @SerialName("weather_code") val code: Int? = null,
    @SerialName("temperature_max_c") val high: Double? = null,
    @SerialName("temperature_min_c") val low: Double? = null,
    @SerialName("precipitation_sum_mm") val rainMm: Double? = null,
    @SerialName("wind_max_kph") val windMax: Double? = null,
    @SerialName("wind_direction_deg") val windDirection: Double? = null,
    val sunrise: String? = null,
    val sunset: String? = null,
) {
    val sky get() = Sky.ofCode(code)
}

@Serializable
data class ForecastResponse(val days: List<DailyForecast>)

@Serializable
data class HourlySlot(
    val time: Moment,
    @SerialName("weather_code") val code: Int? = null,
    @SerialName("temperature_c") val temperature: Double? = null,
    @SerialName("precipitation_mm") val rainMm: Double? = null,
    @SerialName("wind_speed_kph") val windSpeed: Double? = null,
    @SerialName("wind_direction_deg") val windDirection: Double? = null,
    @SerialName("wind_gusts_kph") val windGusts: Double? = null,
    @SerialName("relative_humidity_pct") val humidity: Double? = null,
    @SerialName("uv_index") val uv: Double? = null,
) {
    val sky get() = Sky.ofCode(code)
}

@Serializable
data class HourlyResponse(val hours: List<HourlySlot>)
