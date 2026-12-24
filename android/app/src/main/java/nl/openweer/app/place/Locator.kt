package nl.openweer.app.place

import android.Manifest.permission.ACCESS_COARSE_LOCATION
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Address
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.CancellationSignal
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import nl.openweer.app.text.AppLanguage
import nl.openweer.app.text.tr
import java.io.IOException
import java.time.Duration
import java.time.Instant
import kotlin.coroutines.resume

/** Where the phone is, roughly, and what a spot on the map is called. Android's own services do both. */
class Locator(private val context: Context) {
    private val manager = context.getSystemService(LocationManager::class.java)

    val allowed: Boolean
        get() = ContextCompat.checkSelfPermission(context, ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    /** The place the phone is at; null without permission, without a position, or outside the radar. */
    suspend fun here(): Place? {
        if (!allowed) return null
        val at = position()?.takeIf { it.inNetherlands } ?: return null
        return Place(nameOf(at) ?: tr("Mijn locatie", "My location"), at)
    }

    /** "Amsterdam", or null when Android does not know the spot. */
    suspend fun nameOf(at: Coordinate): String? {
        if (!Geocoder.isPresent()) return null
        val address = withTimeoutOrNull(5_000) { address(at.rounded) } ?: return null
        return address.locality ?: address.subAdminArea ?: address.adminArea
    }

    @SuppressLint("MissingPermission") // `here` checks it
    private suspend fun position(): Coordinate? {
        val providers = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            listOf(LocationManager.FUSED_PROVIDER, LocationManager.NETWORK_PROVIDER)
        } else {
            listOf(LocationManager.NETWORK_PROVIDER)
        }
        val provider = providers.firstOrNull { it in manager.allProviders && manager.isProviderEnabled(it) } ?: return null
        val known = manager.getLastKnownLocation(provider)
        val fresh = known != null && Instant.ofEpochMilli(known.time) > Instant.now() - Duration.ofMinutes(10)
        val location = if (fresh) known else withTimeoutOrNull(8_000) { current(provider) } ?: known
        return location?.run { Coordinate(latitude, longitude) }
    }

    @SuppressLint("MissingPermission")
    private suspend fun current(provider: String): Location? = suspendCancellableCoroutine { continuation ->
        val cancel = CancellationSignal()
        continuation.invokeOnCancellation { cancel.cancel() }
        LocationManagerCompat.getCurrentLocation(manager, provider, cancel, Runnable::run) { continuation.resume(it) }
    }

    private suspend fun address(at: Coordinate): Address? {
        val geocoder = Geocoder(context, AppLanguage.current.locale)
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return withContext(Dispatchers.IO) {
                try {
                    @Suppress("DEPRECATION")
                    geocoder.getFromLocation(at.lat, at.lon, 1)?.firstOrNull()
                } catch (_: IOException) {
                    null // no network: the caller has a name for that
                }
            }
        }
        return suspendCancellableCoroutine { continuation ->
            geocoder.getFromLocation(at.lat, at.lon, 1, object : Geocoder.GeocodeListener {
                override fun onGeocode(addresses: List<Address>) = continuation.resume(addresses.firstOrNull())
                override fun onError(message: String?) = continuation.resume(null)
            })
        }
    }
}
