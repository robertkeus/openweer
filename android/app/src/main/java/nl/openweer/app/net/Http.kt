package nl.openweer.app.net

import java.io.IOException
import java.util.concurrent.TimeUnit
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.serialization.SerializationException
import nl.openweer.app.BuildConfig
import okhttp3.Call
import okhttp3.Callback
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.ResponseBody

/** The server answered, but not with what we asked for. */
class HttpError(val status: Int) : IOException("HTTP $status")

val httpClient: OkHttpClient = OkHttpClient.Builder()
    .connectTimeout(10, TimeUnit.SECONDS)
    .readTimeout(20, TimeUnit.SECONDS)
    .addInterceptor { chain ->
        chain.proceed(chain.request().newBuilder().header("User-Agent", "OpenWeer Android/${BuildConfig.VERSION_NAME}").build())
    }
    .build()

/** The response to [request], or an [HttpError] when its status is not 2xx. */
suspend fun OkHttpClient.fetch(request: Request): Response = suspendCancellableCoroutine { continuation ->
    val call = newCall(request)
    continuation.invokeOnCancellation { call.cancel() }
    call.enqueue(object : Callback {
        override fun onFailure(call: Call, e: IOException) = continuation.resumeWithException(e)

        override fun onResponse(call: Call, response: Response) {
            if (response.isSuccessful) {
                continuation.resume(response) { _, unread, _ -> unread.close() }
            } else {
                response.close()
                continuation.resumeWithException(HttpError(response.code))
            }
        }
    })
}

/** The whole answer, or an [IOException] when it is larger than [most] bytes: it has to fit in memory. */
fun ResponseBody.bytesUpTo(most: Long): ByteArray {
    if (source().request(most + 1)) throw IOException("Answer too large")
    return bytes()
}

/** The result of [block], or null when the network or the server let us down. */
inline fun <T> orNull(block: () -> T): T? = try {
    block()
} catch (_: IOException) {
    null
} catch (_: SerializationException) {
    null
} catch (_: OutsideNetherlands) {
    null
}
