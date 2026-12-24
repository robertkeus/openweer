package nl.openweer.app.weather

import androidx.annotation.DrawableRes
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import nl.openweer.app.R
import nl.openweer.app.text.tr

/** The weather as one word and one line drawing. [UNKNOWN] has neither: many weather stations do not look at the sky. */
@Serializable
enum class Sky(@param:DrawableRes val icon: Int?) {
    @SerialName("clear") CLEAR(R.drawable.ic_sun),
    @SerialName("partly-cloudy") PARTLY_CLOUDY(R.drawable.ic_partly_cloudy),
    @SerialName("cloudy") CLOUDY(R.drawable.ic_cloudy),
    @SerialName("fog") FOG(R.drawable.ic_fog),
    @SerialName("drizzle") DRIZZLE(R.drawable.ic_rain_drizzle),
    @SerialName("rain") RAIN(R.drawable.ic_rain),
    @SerialName("thunder") THUNDER(R.drawable.ic_thunderstorm),
    @SerialName("snow") SNOW(R.drawable.ic_snow),
    @SerialName("unknown") UNKNOWN(null);

    val title: String?
        get() = when (this) {
            CLEAR -> tr("Helder", "Clear")
            PARTLY_CLOUDY -> tr("Half bewolkt", "Partly cloudy")
            CLOUDY -> tr("Bewolkt", "Cloudy")
            FOG -> tr("Mist", "Fog")
            DRIZZLE -> tr("Motregen", "Drizzle")
            RAIN -> tr("Regen", "Rain")
            THUNDER -> tr("Onweer", "Thunder")
            SNOW -> tr("Sneeuw", "Snow")
            UNKNOWN -> null
        }

    companion object {
        /** From a WMO weather code, as in the daily and hourly forecast. */
        fun ofCode(code: Int?): Sky = when (code) {
            null -> UNKNOWN
            0, 1 -> CLEAR
            2 -> PARTLY_CLOUDY
            45, 48 -> FOG
            in 51..57 -> DRIZZLE
            in 61..67, in 80..82 -> RAIN
            in 71..77, 85, 86 -> SNOW
            in 95..99 -> THUNDER
            else -> CLOUDY
        }
    }
}
