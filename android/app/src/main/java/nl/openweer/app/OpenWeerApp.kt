package nl.openweer.app

import android.app.Application
import nl.openweer.app.settings.Prefs

class OpenWeerApp : Application() {
    override fun onCreate() {
        super.onCreate()
        Prefs.load(this)
    }
}
