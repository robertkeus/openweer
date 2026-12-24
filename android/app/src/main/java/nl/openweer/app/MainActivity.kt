package nl.openweer.app

import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.ActivityInfo
import android.content.res.Configuration
import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.runtime.DisposableEffect
import nl.openweer.app.alerts.Notifier
import nl.openweer.app.settings.Prefs
import nl.openweer.app.ui.App
import nl.openweer.app.ui.main.MainModel

class MainActivity : ComponentActivity() {
    private val model: MainModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        lockPhone(resources.configuration)
        if (savedInstanceState == null) open(intent)
        setContent {
            App(model) { dark ->
                DisposableEffect(dark) {
                    val bars = if (dark) SystemBarStyle.dark(Color.TRANSPARENT) else SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
                    enableEdgeToEdge(bars, bars)
                    onDispose {}
                }
            }
        }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        lockPhone(newConfig)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        open(intent)
    }

    /** On a phone the radar needs the height, so it stays upright. Tablets and opened foldables turn freely. */
    @SuppressLint("SourceLockedOrientationActivity")
    private fun lockPhone(configuration: Configuration) {
        requestedOrientation =
            if (configuration.smallestScreenWidthDp < 600) ActivityInfo.SCREEN_ORIENTATION_PORTRAIT else ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
    }

    /** From a rain alert: go to the place it was about. */
    private fun open(intent: Intent) {
        val id = intent.getStringExtra(Notifier.EXTRA_FAVORITE) ?: return
        Prefs.favorites.firstOrNull { it.id == id }?.let { model.goTo(it.place) }
    }
}
