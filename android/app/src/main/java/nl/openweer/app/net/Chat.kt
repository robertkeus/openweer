package nl.openweer.app.net

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.flowOn
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import nl.openweer.app.BuildConfig
import nl.openweer.app.place.Place
import nl.openweer.app.rain.Rain
import nl.openweer.app.rain.RainSample
import nl.openweer.app.text.AppLanguage
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.IOException
import java.time.Instant
import java.util.concurrent.TimeUnit

@Serializable
data class ChatTurn(val role: String, val content: String)

/** What the model needs to know to answer about the weather someone is looking at. */
@Serializable
data class ChatContext(
    @SerialName("location_name") val place: String,
    val lat: Double,
    val lon: Double,
    @SerialName("cursor_at") val cursorAt: Moment?,
    val samples: List<RainSample>,
    val language: String,
) {
    constructor(place: Place, cursorAt: Instant?, rain: Rain?) : this(
        place.name, place.at.rounded.lat, place.at.rounded.lon, cursorAt, rain?.samples.orEmpty(), AppLanguage.current.tag,
    )
}

/** Asks the weather question and streams the answer, word by word. */
class Chat(private val base: String = BuildConfig.API_BASE, client: OkHttpClient = httpClient) {
    @Serializable
    private data class Ask(val messages: List<ChatTurn>, val context: ChatContext)

    @Serializable
    private data class Chunk(val choices: List<Choice> = emptyList(), val error: String? = null)

    @Serializable
    private data class Choice(val delta: Delta = Delta())

    @Serializable
    private data class Delta(val content: String? = null)

    private companion object {
        /** A line holds one word. Whatever is longer is no answer, and would have to fit in memory. */
        const val LONGEST_LINE = 64L * 1024
    }

    private val client = client.newBuilder().readTimeout(60, TimeUnit.SECONDS).build()

    fun answer(turns: List<ChatTurn>, context: ChatContext): Flow<String> = flow {
        val body = AppJson.encodeToString(Ask(turns, context)).toRequestBody("application/json".toMediaType())
        val request = Request.Builder().url("$base/api/chat").header("Accept", "text/event-stream").post(body).build()
        client.fetch(request).use { response ->
            while (true) {
                currentCoroutineContext().ensureActive()
                val source = response.body.source()
                if (source.exhausted()) break
                val line = source.readUtf8LineStrict(LONGEST_LINE)
                val data = line.takeIf { it.startsWith("data:") }?.removePrefix("data:")?.trim() ?: continue
                if (data == "[DONE]") break
                val chunk = AppJson.decodeFromString<Chunk>(data)
                chunk.error?.let { throw IOException(it) }
                chunk.choices.firstOrNull()?.delta?.content?.let { if (it.isNotEmpty()) emit(it) }
            }
        }
    }.flowOn(Dispatchers.IO)
}
