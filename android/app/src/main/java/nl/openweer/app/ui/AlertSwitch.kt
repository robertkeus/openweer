package nl.openweer.app.ui

import android.Manifest.permission.POST_NOTIFICATIONS
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Build
import android.provider.Settings
import androidx.activity.compose.LocalActivity
import androidx.activity.compose.ManagedActivityResultLauncher
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts.RequestPermission
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.core.app.ActivityCompat
import androidx.lifecycle.compose.LifecycleResumeEffect
import nl.openweer.app.alerts.Notifier
import nl.openweer.app.background.Refresh
import nl.openweer.app.favorites.Favorite
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.tr
import nl.openweer.app.ui.parts.Question

/** Android no longer asks, so only the settings can help. Someone who just said no does not need to hear that. */
fun Activity?.isBlocked(permission: String) = this == null || !ActivityCompat.shouldShowRequestPermissionRationale(this, permission)

/** Rain alerts on or off. On needs Android's permission too, so the switch shows what will really happen. */
@Stable
class AlertSwitch(private val context: Context, private val activity: Activity?) {
    lateinit var launcher: ManagedActivityResultLauncher<String, Boolean>
    private var allowed by mutableStateOf(Notifier.allowed(context))
    private var refused by mutableStateOf(false)
    private var then: () -> Unit = {}
    private var explain = false

    val isOn get() = Prefs.alertsOn && allowed

    fun check() {
        allowed = Notifier.allowed(context)
    }

    fun set(on: Boolean) = if (on) turnOn(explainRefusal = true) {} else save(false)

    fun turnOn(explainRefusal: Boolean = false, then: () -> Unit) {
        this.then = then
        explain = explainRefusal
        when {
            Notifier.allowed(context) -> answered(true)
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU -> launcher.launch(POST_NOTIFICATIONS)
            else -> answered(false) // before Android 13 there is nothing to ask: it was switched off in the settings
        }
    }

    fun answered(granted: Boolean) {
        check()
        if (granted) save(true) else refused = explain && (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || activity.isBlocked(POST_NOTIFICATIONS))
        then()
    }

    fun setFavorites(favorites: List<Favorite>) {
        Prefs.favorites = favorites
        Refresh.schedule(context)
    }

    private fun save(on: Boolean) {
        Prefs.alertsOn = on
        Refresh.schedule(context)
    }

    @Composable
    fun Explanation() {
        if (!refused) return
        Question(
            tr("Meldingen uitgeschakeld", "Notifications disabled"),
            tr(
                "Meldingen staan voor OpenWeer uit in de Android-instellingen. Open de instellingen om ze weer aan te zetten.",
                "Notifications for OpenWeer are off in Android's settings. Open the settings to turn them back on.",
            ),
            tr("Open instellingen", "Open settings"),
            { context.startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)) },
        ) { refused = false }
    }
}

@Composable
fun rememberAlertSwitch(): AlertSwitch {
    val context = LocalContext.current
    val activity = LocalActivity.current
    val switch = remember { AlertSwitch(context, activity) }
    switch.launcher = rememberLauncherForActivityResult(RequestPermission(), switch::answered)
    LifecycleResumeEffect(Unit) {
        switch.check() // it may have changed in the settings
        onPauseOrDispose {}
    }
    return switch
}
