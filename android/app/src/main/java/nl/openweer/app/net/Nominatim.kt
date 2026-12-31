package nl.openweer.app.net

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import nl.openweer.app.place.Coordinate
import nl.openweer.app.place.Place
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.OkHttpClient
import okhttp3.Request

/** A place someone searched for, with the region that tells it apart: "Stichtse Vecht, Utrecht". */
data class FoundPlace(val id: Long, val place: Place, val region: String?)

/** Finds places in the Netherlands, Belgium and Germany by name, through OpenStreetMap's own search. */
class Nominatim(private val base: String = "https://nominatim.openstreetmap.org", private val client: OkHttpClient = httpClient) {
    @Serializable
    private data class Hit(
        @SerialName("place_id") val id: Long,
        val lat: Double,
        val lon: Double,
        val name: String = "",
        @SerialName("display_name") val displayName: String = "",
    )

    private companion object {
        const val LARGEST = 1024L * 1024
    }

    suspend fun search(query: String): List<FoundPlace> {
        val url = "$base/search".toHttpUrl().newBuilder()
            .addQueryParameter("q", query)
            .addQueryParameter("format", "jsonv2")
            .addQueryParameter("limit", "8")
            .addQueryParameter("countrycodes", "nl,be,de")
            .addQueryParameter("accept-language", "nl")
            .build()
        val hits = withContext(Dispatchers.IO) {
            client.fetch(Request.Builder().url(url).build()).use { AppJson.decodeFromString<List<Hit>>(it.body.bytesUpTo(LARGEST).decodeToString()) }
        }
        val found = hits.distinctBy { it.id }.mapNotNull { hit ->
            val parts = hit.displayName.split(",").map { it.trim() }
            val place = Place(hit.name.ifEmpty { parts.first() }, Coordinate(hit.lat, hit.lon))
            val region = parts.drop(1).filter { "nederland" !in it.lowercase() }.take(2).joinToString(", ")
            FoundPlace(hit.id, place, region.ifEmpty { null }).takeIf { place.at.isCovered && place.name.isNotEmpty() }
        }
        return found.filterIndexed { i, one -> found.take(i).none { it.place.isSameAs(one.place) } }
    }

    /**
     * OpenStreetMap lists a town, its district and its municipality apart.
     * A namesake more than about 10 km away is another place.
     */
    private fun Place.isSameAs(other: Place) =
        name.equals(other.name, ignoreCase = true) && at.isNear(other.at, degrees = 0.1)
}
